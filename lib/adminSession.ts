const LS_TOKEN = 'shuk_admin_token';

export function getAdminToken(): string {
  try {
    return sessionStorage.getItem(LS_TOKEN) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token: string) {
  try {
    sessionStorage.setItem(LS_TOKEN, token);
  } catch {
    /* ignore */
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(LS_TOKEN);
    sessionStorage.removeItem('shuk_admin_auth');
    sessionStorage.removeItem('shuk_admin_pw');
  } catch {
    /* ignore */
  }
}

export function adminHeaders(extra?: HeadersInit): HeadersInit {
  const token = getAdminToken();
  return {
    ...(extra || {}),
    ...(token ? { 'x-admin-token': token } : {}),
  };
}

export async function loginAdmin(user: string, password: string): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ user, password }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data?.token) return false;
    setAdminToken(data.token);
    return true;
  } catch {
    return false;
  }
}

export async function logoutAdmin() {
  const token = getAdminToken();
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: adminHeaders(),
    });
  } catch {
    /* ignore */
  }
  if (token) clearAdminToken();
  else clearAdminToken();
}

export async function migrateInlineMedia(): Promise<{ ok: boolean; migrated?: number; failed?: number; alreadyClean?: boolean; error?: string }> {
  try {
    const res = await fetch('/api/migrate-media', {
      method: 'POST',
      headers: adminHeaders({ 'content-type': 'application/json' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || `שגיאה ${res.status}` };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'החיבור נכשל' };
  }
}
