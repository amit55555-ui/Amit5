// Cloudflare Pages Function — shared product catalog stored in KV.
// Binding required: PRODUCTS_KV
// Admin writes require a session token from /api/admin/login
// or a password configured in ADMIN_USERS / ADMIN_PASSWORD.

import { authorize } from '../_lib/auth.js';
import { catalogHasInlineMedia, migrateCatalogMedia } from '../_lib/media.js';

const KEY = 'catalog';
const EMPTY = { custom: [], overrides: {}, hidden: [], coupons: {} };

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function cleanCatalog(data) {
  return {
    custom: Array.isArray(data.custom) ? data.custom : [],
    overrides: data.overrides && typeof data.overrides === 'object' ? data.overrides : {},
    hidden: Array.isArray(data.hidden) ? data.hidden : [],
    coupons: data.coupons && typeof data.coupons === 'object' && !Array.isArray(data.coupons) ? data.coupons : {},
  };
}

// GET /api/products → { custom, overrides, hidden, coupons }
export async function onRequestGet({ env }) {
  if (!env.PRODUCTS_KV) return json(EMPTY);
  try {
    const raw = await env.PRODUCTS_KV.get(KEY);
    return json(raw ? JSON.parse(raw) : EMPTY);
  } catch {
    return json(EMPTY);
  }
}

// POST /api/products  body: { data: { custom, overrides, hidden, coupons } }
export async function onRequestPost({ request, env }) {
  if (!env.PRODUCTS_KV) return json({ error: 'KV not configured' }, 500);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad json' }, 400);
  }
  if (!(await authorize(request, env, body.password))) {
    return json({ error: 'unauthorized' }, 401);
  }

  let clean = cleanCatalog(body.data || {});
  if (env.MEDIA_BUCKET && catalogHasInlineMedia(clean)) {
    const migrated = await migrateCatalogMedia(env.MEDIA_BUCKET, clean);
    clean = migrated.catalog;
  }
  await env.PRODUCTS_KV.put(KEY, JSON.stringify(clean));
  return json({ ok: true });
}
