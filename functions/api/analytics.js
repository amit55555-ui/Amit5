// Cloudflare Pages Function — shared, cross-device analytics stored in KV.
// Uses the same PRODUCTS_KV binding as the catalog (key: "analytics").

import { authorize } from '../_lib/auth.js';

const KEY = 'analytics';
const FIELDS = ['views', 'likes', 'clicks', 'shares'];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function onRequestGet({ request, env }) {
  if (!(await authorize(request, env))) return json({ error: 'unauthorized' }, 401);
  if (!env.PRODUCTS_KV) return json({});
  try {
    const raw = await env.PRODUCTS_KV.get(KEY);
    return json(raw ? JSON.parse(raw) : {});
  } catch {
    return json({});
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.PRODUCTS_KV) return json({ ok: true });
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad json' }, 400);
  }
  if (body.reset === true) {
    if (!(await authorize(request, env, body.password))) return json({ error: 'unauthorized' }, 401);
    await env.PRODUCTS_KV.put(KEY, JSON.stringify({}));
    return json({ ok: true });
  }

  const events = Array.isArray(body.events) ? body.events : [];
  if (events.length === 0) return json({ ok: true });

  let map;
  try {
    const raw = await env.PRODUCTS_KV.get(KEY);
    map = raw ? JSON.parse(raw) : {};
  } catch {
    map = {};
  }

  let changed = false;
  for (const ev of events) {
    if (!ev || typeof ev.id !== 'string' || !FIELDS.includes(ev.type)) continue;
    const n = Math.min(Math.max(parseInt(ev.n, 10) || 1, 1), 1000);
    const cur = map[ev.id] || { views: 0, likes: 0, clicks: 0, shares: 0 };
    cur[ev.type] += n;
    map[ev.id] = cur;
    changed = true;
  }
  if (changed) await env.PRODUCTS_KV.put(KEY, JSON.stringify(map));
  return json({ ok: true });
}
