import { authorize } from '../_lib/auth.js';
import { catalogHasInlineMedia, migrateCatalogMedia } from '../_lib/media.js';

const KEY = 'catalog';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function onRequestPost({ request, env }) {
  if (!(await authorize(request, env))) return json({ error: 'unauthorized' }, 401);
  if (!env.PRODUCTS_KV) return json({ error: 'KV not configured' }, 500);
  if (!env.MEDIA_BUCKET) return json({ error: 'R2 not configured' }, 500);

  let catalog;
  try {
    const raw = await env.PRODUCTS_KV.get(KEY);
    catalog = raw ? JSON.parse(raw) : { custom: [], overrides: {}, hidden: [], coupons: {} };
  } catch {
    return json({ error: 'catalog unreadable' }, 500);
  }

  if (!catalogHasInlineMedia(catalog)) {
    return json({ ok: true, migrated: 0, failed: 0, alreadyClean: true });
  }

  const { catalog: next, stats } = await migrateCatalogMedia(env.MEDIA_BUCKET, catalog);
  await env.PRODUCTS_KV.put(KEY, JSON.stringify(next));
  return json({ ok: true, ...stats, alreadyClean: false });
}
