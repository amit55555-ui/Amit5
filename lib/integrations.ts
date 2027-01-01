// ── Third-party integrations config ──────────────────────────────────────────
// Fill these in to turn on tracking and the Telegram popup. While a value is
// empty, that integration stays completely OFF (no scripts, no popup) — safe.

// Google Analytics 4 — your Measurement ID, looks like "G-XXXXXXXXXX".
export const GA_ID = '';

// Facebook (Meta) Pixel — your numeric Pixel ID, e.g. "123456789012345".
export const FB_PIXEL_ID = '';

// Telegram deals channel/group popup.
export const TELEGRAM = {
  url: '',                       // e.g. "https://t.me/metzion_deals"
  name: 'מבצעים חמים של מציאון', // heading shown in the popup
  desc: 'הצטרפו לערוץ הטלגרם וקבלו קודי קופון ומבצעים בלעדיים לפני כולם 🔥',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { gtag?: (...args: any[]) => void; fbq?: (...args: any[]) => void; }
}

// Fire a conversion signal (used when a shopper opens a product's buy link) to
// both GA4 and the Meta Pixel, if configured. Safe no-op otherwise.
export function trackBuyEvent(productId?: string) {
  if (typeof window === 'undefined') return;
  try {
    if (GA_ID && window.gtag) window.gtag('event', 'affiliate_click', { item_id: productId || '' });
    if (FB_PIXEL_ID && window.fbq) window.fbq('track', 'Lead', { content_ids: productId ? [productId] : [] });
  } catch {
    /* never let tracking break the app */
  }
}
