// Cloudflare Pages Function — best-effort product details fetcher.
// Given an AliExpress (affiliate) link, follows redirects to the product page
// and extracts name / image / price from its Open Graph meta tags. Runs on
// Cloudflare (which can reach AliExpress), gated behind admin auth. Never
// fabricates data — returns what it could read, empty otherwise.

import { authorize } from '../_lib/auth.js';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const pick = (html, re) => { const m = re.exec(html); return m ? m[1] : ''; };
const decode = (s) => (s || '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  .replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

export async function onRequestPost({ request, env }) {
  if (!(await authorize(request, env))) return json({ error: 'unauthorized' }, 401);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad json' }, 400); }
  const url = typeof body.url === 'string' ? body.url.trim() : '';
  if (!/^https?:\/\//i.test(url)) return json({ error: 'bad url' }, 400);

  let host;
  try { host = new URL(url).hostname; } catch { return json({ error: 'bad url' }, 400); }
  // SSRF guard: only allow AliExpress links.
  if (!/(^|\.)aliexpress\.(com|us|ru|es|co\.il)$|aliexpress/i.test(host)) {
    return json({ error: 'only aliexpress links' }, 400);
  }

  let html;
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'accept-language': 'he-IL,he;q=0.9,en;q=0.8',
        'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    html = await res.text();
  } catch {
    return json({ ok: false, error: 'fetch failed' }, 200);
  }

  let name = pick(html, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
          || pick(html, /<meta[^>]+name=["']twitter:title["'][^>]+content=["']([^"']+)["']/i)
          || pick(html, /<title[^>]*>([^<]+)<\/title>/i);
  name = decode(name).replace(/\s*[-–|]\s*AliExpress.*$/i, '').trim();

  let image = pick(html, /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
           || pick(html, /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
  image = decode(image);
  if (image.startsWith('//')) image = 'https:' + image;

  let price = pick(html, /<meta[^>]+property=["']og:price:amount["'][^>]+content=["']([^"']+)["']/i);
  if (!price) {
    const m = /"(?:formatedActivityPrice|formatedPrice|salePrice|minPrice|minActMinPrice)"\s*:\s*"?[^\d"]*([\d][\d.,]*)/i.exec(html);
    if (m) price = m[1];
  }
  price = (price || '').replace(/[^\d.]/g, '');

  if (!name && !image) return json({ ok: false, error: 'no data' }, 200);
  return json({ ok: true, name, image, price });
}
