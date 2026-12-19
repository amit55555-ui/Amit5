export type Category =
  | 'tactical'
  | 'pokemon'
  | 'kids'
  | 'garden'
  | 'home'
  | 'cleaning'
  | 'bachelorette'
  | 'bachelor'
  | 'gadgets'
  | 'auto'
  | 'camping'
  | 'jewelry'
  | 'summer'
  | 'pets'
  | 'babies';

export type Badge = 'sale' | 'new' | 'top' | 'rec' | '';
export type SwipeDirection = 'right' | 'left' | 'up';

export interface Product {
  id: string;
  name: string;
  cat: Category;
  cat2?: Category;   // optional second category — product shows under both
  coupon?: string;   // optional per-product coupon line (overrides category coupon)
  desc: string;
  price?: string;
  orig?: string;
  link: string;
  emoji?: string;
  badge?: Badge;
  stars: number;
  mediaData?: string | null;
  mediaType?: 'image' | 'video' | null;
}

// The key order here also defines the order categories appear in the app tabs.
export const CAT_LABELS: Record<Category, string> = {
  babies:       'תינוקות',
  pokemon:      'פוקימון',
  kids:         'ילדים',
  garden:       'גינה',
  home:         'בית',
  cleaning:     'ניקיון',
  bachelorette: 'מסיבת רווקות',
  bachelor:     'מסיבת רווקים',
  gadgets:      'גאדטים וטכנולוגיה',
  auto:         'רכב ואביזרים',
  camping:      'טיולים וקמפינג',
  jewelry:      'תכשיטים',
  summer:       'קיץ',
  pets:         'בעלי חיים',
  tactical:     'ציוד טקטי',
};

export const CAT_EMOJI: Record<Category, string> = {
  tactical:     '🪖',
  pokemon:      '⚡',
  kids:         '🧸',
  garden:       '🪴',
  home:         '🏠',
  cleaning:     '🧹',
  bachelorette: '💍',
  bachelor:     '🍾',
  gadgets:      '📱',
  auto:         '🚗',
  camping:      '⛺',
  jewelry:      '💎',
  summer:       '☀️',
  pets:         '🐾',
  babies:       '🍼',
};

export const CAT_BG: Record<Category, string> = {
  tactical:     'linear-gradient(135deg,#e8ede0,#c7d0b8)',
  pokemon:      'linear-gradient(135deg,#fff9c4,#fff176)',
  kids:         'linear-gradient(135deg,#fce4ec,#f8bbd0)',
  garden:       'linear-gradient(135deg,#e8f5e9,#a5d6a7)',
  home:         'linear-gradient(135deg,#fff0e0,#ffd4a0)',
  cleaning:     'linear-gradient(135deg,#e0f7fa,#b2ebf2)',
  bachelorette: 'linear-gradient(135deg,#f3e5f5,#e1bee7)',
  bachelor:     'linear-gradient(135deg,#e3f2fd,#90caf9)',
  gadgets:      'linear-gradient(135deg,#e8eaf6,#c5cae9)',
  auto:         'linear-gradient(135deg,#e0f2f1,#b2dfdb)',
  camping:      'linear-gradient(135deg,#f1f8e9,#c8e6c9)',
  jewelry:      'linear-gradient(135deg,#fce4ec,#f48fb1)',
  summer:       'linear-gradient(135deg,#fff3e0,#ffcc80)',
  pets:         'linear-gradient(135deg,#efebe9,#bcaaa4)',
  babies:       'linear-gradient(135deg,#fdf2f8,#fbcfe8)',
};

export const BADGE_CONFIG: Record<string, { label: string; cls: string }> = {
  sale: { label: '🔥 מבצע',      cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  new:  { label: '🆕 חדש',       cls: 'bg-sky-100 text-sky-800 border-sky-200' },
  top:  { label: '⭐ הכי נמכר',  cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  rec:  { label: '✅ מומלץ',     cls: 'bg-green-100 text-green-800 border-green-200' },
};

// Per-category coupon codes, managed from the admin panel and stored with the
// catalog. Any product whose primary OR secondary category has an enabled
// coupon shows a coupon banner on its card.
export interface Coupon { code: string; percent: number; enabled?: boolean; text?: string; }
export type CouponMap = Partial<Record<Category, Coupon>>;

// Fallback shown until the admin configures coupons on the server.
export const DEFAULT_COUPONS: CouponMap = {
  tactical: { code: 'ספרטה5', percent: 5, enabled: true },
};

export function couponFor(
  p: { cat: Category; cat2?: Category },
  coupons: CouponMap = DEFAULT_COUPONS,
): Coupon | null {
  const c = coupons[p.cat] || (p.cat2 ? coupons[p.cat2] : undefined);
  return c && c.enabled !== false && !!c.code ? c : null;
}

// The line shown in the coupon banner — a custom text if set, else auto-formatted.
export function couponText(c: Coupon): string {
  return (c.text && c.text.trim()) || `קוד קופון: ${c.code} — ${c.percent}% הנחה בקנייה`;
}

// The coupon line to show for a product: its own per-product coupon line wins;
// otherwise the category coupon (if any). Returns null when nothing should show.
export function couponLineFor(
  p: { cat: Category; cat2?: Category; coupon?: string },
  coupons?: CouponMap,
): string | null {
  if (p.coupon && p.coupon.trim()) return p.coupon.trim();
  const c = couponFor(p, coupons);
  return c ? couponText(c) : null;
}
