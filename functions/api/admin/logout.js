import { readToken, revokeToken } from '../../_lib/auth.js';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function onRequestPost({ request, env }) {
  await revokeToken(env, readToken(request));
  return json({ ok: true });
}
