import { checkLogin, issueToken, parseAdminUsers } from '../../_lib/auth.js';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function onRequestPost({ request, env }) {
  if (!env.PRODUCTS_KV) return json({ error: 'KV not configured' }, 500);
  if (parseAdminUsers(env).length === 0) {
    return json({ error: 'admin users not configured' }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad json' }, 400);
  }

  if (!checkLogin(env, body.user, body.password)) {
    return json({ error: 'unauthorized' }, 401);
  }

  const token = await issueToken(env);
  return json({ ok: true, token });
}
