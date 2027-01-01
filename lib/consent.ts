// Cookie-consent state. Tracking (GA4 / Meta Pixel / GTM) loads only after the
// visitor accepts, so the site is privacy-compliant by default.
export const CONSENT_KEY = 'mz_cookie_consent';
export type Consent = 'accepted' | 'declined' | '';
export const CONSENT_EVENT = 'mz-consent';

export function getConsent(): Consent {
  if (typeof window === 'undefined') return '';
  try { return (localStorage.getItem(CONSENT_KEY) as Consent) || ''; } catch { return ''; }
}

export function setConsent(v: Consent) {
  try { localStorage.setItem(CONSENT_KEY, v); } catch { /**/ }
  try { window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: v })); } catch { /**/ }
}
