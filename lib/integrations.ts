// ── Third-party integrations config ──────────────────────────────────────────
// Fill these in to turn on tracking and the Telegram popup. While a value is
// empty, that integration stays completely OFF (no scripts, no popup) — safe.

// Google Tag Manager — container ID, looks like "GTM-XXXXXXX". When set, manage
// GA4, the Meta Pixel and any other tag from the GTM web UI (no code changes).
export const GTM_ID = 'GTM-NG5LPHS3';

// Google Analytics 4 — your Measurement ID, looks like "G-XXXXXXXXXX".
// Leave empty if you run GA4 through GTM above (avoids double-counting).
export const GA_ID = 'G-LQLPZWGPS5';

// Facebook (Meta) Pixel — your numeric Pixel ID, e.g. "123456789012345".
// Leave empty if you add the Pixel through GTM instead.
export const FB_PIXEL_ID = '1206345525661934';

// Telegram deals channel/group popup.
export const TELEGRAM = {
  url: 'https://t.me/metziondeals',                       // e.g. "https://t.me/metzion_deals"
  name: 'מבצעים חמים של מציאון', // heading shown in the popup
  desc: 'הצטרפו לערוץ הטלגרם וקבלו קודי קופון ומבצעים בלעדיים לפני כולם 🔥',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window { gtag?: (...args: any[]) => void; fbq?: (...args: any[]) => void; dataLayer?: any[]; }
}

// Fire a conversion signal (used when a shopper opens a product's buy link) to
// GA4, the Meta Pixel, and the GTM dataLayer, if configured. Safe no-op otherwise.
export function trackBuyEvent(productId?: string) {
  if (typeof window === 'undefined') return;
  try {
    if (GA_ID && window.gtag) window.gtag('event', 'affiliate_click', { item_id: productId || '' });
    if (FB_PIXEL_ID && window.fbq) window.fbq('track', 'Lead', { content_ids: productId ? [productId] : [] });
    // GTM: push an event so you can build GA4/Pixel conversion triggers in the UI.
    if (GTM_ID) { window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: 'affiliate_click', item_id: productId || '' }); }
  } catch {
    /* never let tracking break the app */
  }
}
