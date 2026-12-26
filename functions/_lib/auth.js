// Shared admin auth for Cloudflare Pages Functions.
// Credentials live only in environment variables — never in source:
//   ADMIN_USERS = [{"user":"amit","pass":"..."},{"user":"Shani","pass":"..."}]
//   or ADMIN_USERS = amit:secret,Shani:secret
//   ADMIN_PASSWORD = optional shared fallback password
//   ADMIN_USER     = username for ADMIN_PASSWORD (default: admin)

const SESSION_PREFIX = 'admin_session:';
const SESSION_TTL = 60 * 60 * 12; // 12 hours

export function parseAdminUsers(env) {
  const users = [];
  const raw = typeof env.ADMIN_USERS === 'string' ? env.ADMIN_USERS.trim() : '';
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && item.user && item.pass) {
            users.push({ user: String(item.user), pass: String(item.pass) });
          }
        }
      }
    } catch {
      for (const part of raw.split(',')) {
        const i = part.indexOf(':');
        if (i > 0) {
          users.push({ user: part.slice(0, i).trim(), pass: part.slice(i + 1) });
        }
      }
    }
  }
  if (env.ADMIN_PASSWORD) {
    users.push({
      user: String(env.ADMIN_USER || 'admin'),
      pass: String(env.ADMIN_PASSWORD),
    });
  }
  return users.filter((u) => u.user && u.pass);
}

export function checkLogin(env, user, password) {
  const name = String(user || '').trim().toLowerCase();
  const pass = String(password || '');
  if (!name || !pass) return false;
  return parseAdminUsers(env).some(
    (u) => u.user.toLowerCase() === name && u.pass === pass,
  );
}

export function checkPassword(env, password) {
  const pass = String(password || '');
  if (!pass) return false;
  return parseAdminUsers(env).some((u) => u.pass === pass);
}

export async function issueToken(env) {
  if (!env.PRODUCTS_KV) throw new Error('KV not configured');
  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, '');
  await env.PRODUCTS_KV.put(`${SESSION_PREFIX}${token}`, '1', {
    expirationTtl: SESSION_TTL,
  });
  return token;
}

export async function verifyToken(env, token) {
  if (!token || !env.PRODUCTS_KV) return false;
  const value = await env.PRODUCTS_KV.get(`${SESSION_PREFIX}${token}`);
  return value === '1';
}

export async function revokeToken(env, token) {
  if (!token || !env.PRODUCTS_KV) return;
  await env.PRODUCTS_KV.delete(`${SESSION_PREFIX}${token}`);
}

export function readToken(request) {
  return request.headers.get('x-admin-token') || '';
}

export async function authorize(request, env, bodyPassword) {
  if (await verifyToken(env, readToken(request))) return true;
  const url = new URL(request.url);
  const password =
    bodyPassword ||
    request.headers.get('x-admin-password') ||
    url.searchParams.get('password') ||
    '';
  return checkPassword(env, password);
}
