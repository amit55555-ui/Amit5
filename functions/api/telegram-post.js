// Cloudflare Pages Function — post a random product from the catalog to the
// Telegram deals channel. Triggered on a schedule (GitHub Actions cron) with the
// shared CRON_SECRET, or manually from the admin (admin session).
//
// Required environment variables (Cloudflare → Pages → Settings → Variables):
//   TELEGRAM_BOT_TOKEN = token from @BotFather (the bot must be an ADMIN of the channel)
//   TELEGRAM_CHANNEL   = @metziondeals   (or the numeric chat id)
//   CRON_SECRET        = a random string (also stored as a GitHub Actions secret)

import { authorize } from '../_lib/auth.js';

const KEY = 'catalog';
const RECENT_KEY = 'tg_recent';
const SITE = 'https://metzion.co.il';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function couponLine(p, coupons) {
  if (p.coupon && String(p.coupon).trim()) return String(p.coupon).trim();
  const c = (coupons && (coupons[p.cat] || (p.cat2 && coupons[p.cat2]))) || null;
  if (!c || c.enabled === false || !c.code) return '';
  return (c.text && c.text.trim()) || `קוד קופון: ${c.code} — ${c.percent}% הנחה`;
}

function absImage(media) {
  if (!media || typeof media !== 'string') return '';
  if (media.startsWith('data:')) return '';           // base64 can't be sent by URL
  if (media.startsWith('/api/media')) return SITE + media;
  if (media.startsWith('//')) return 'https:' + media;
  if (media.startsWith('http')) return media;
  return '';
}

function caption(p, coupons) {
  const lines = ['🔥 מציאה חדשה במציאון!', '', p.name];
  if (p.price) lines.push(`💰 ₪${p.price}${p.orig ? ` (במקום ₪${p.orig})` : ''}`);
  const cp = couponLine(p, coupons);
  if (cp) lines.push(`🎟️ ${cp}`);
  lines.push('', `🛒 לרכישה: ${p.link}`, '', `✨ עוד אלפי מציאות: ${SITE}`);
  return lines.join('\n');
}

async function handle(env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const channel = env.TELEGRAM_CHANNEL;
  if (!token || !channel) return json({ error: 'telegram not configured' }, 500);
  if (!env.PRODUCTS_KV) return json({ error: 'KV not configured' }, 500);

  let cat;
  try { cat = JSON.parse((await env.PRODUCTS_KV.get(KEY)) || '{}'); } catch { cat = {}; }
  const hidden = new Set(cat.hidden || []);
  let pool = [...(cat.custom || []), ...Object.values(cat.overrides || {})]
    .filter(p => p && p.link && !hidden.has(p.id));
  if (pool.length === 0) return json({ error: 'no products with links to post' }, 200);

  // Avoid repeating recently-posted products.
  let recent = [];
  try { recent = JSON.parse((await env.PRODUCTS_KV.get(RECENT_KEY)) || '[]'); } catch { recent = []; }
  let candidates = pool.filter(p => !recent.includes(p.id));
  if (candidates.length === 0) candidates = pool;       // all posted recently → reset

  const p = candidates[Math.floor(Math.random() * candidates.length)];
  const img = absImage(p.mediaData);
  const text = caption(p, cat.coupons || {});

  const api = (method, body) => fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }).then(r => r.json());

  let tg;
  if (img) tg = await api('sendPhoto', { chat_id: channel, photo: img, caption: text });
  else     tg = await api('sendMessage', { chat_id: channel, text, disable_web_page_preview: false });

  if (!tg || tg.ok !== true) return json({ error: 'telegram error', detail: tg && tg.description }, 502);

  // Remember this product (keep last 15).
  recent.push(p.id);
  while (recent.length > 15) recent.shift();
  try { await env.PRODUCTS_KV.put(RECENT_KEY, JSON.stringify(recent)); } catch { /**/ }

  return json({ ok: true, posted: p.name, withPhoto: !!img });
}

// Cron trigger (GitHub Actions) — authorized by the shared secret.
export async function onRequestPost({ request, env }) {
  const secret = request.headers.get('x-cron-secret') || '';
  const authed = (env.CRON_SECRET && secret === env.CRON_SECRET) || (await authorize(request, env));
  if (!authed) return json({ error: 'unauthorized' }, 401);
  return handle(env);
}
