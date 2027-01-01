import type { Product } from '@/types';

const filled = (value?: string | null) => !!(value && String(value).trim());

function replacedProduct(base: Product, override: Product): boolean {
  const nameChanged = filled(override.name) && override.name.trim() !== String(base.name || '').trim();
  const linkChanged = filled(override.link) && override.link.trim() !== String(base.link || '').trim();
  return nameChanged || linkChanged;
}

// Apply an admin override on top of a built-in product.
// Empty fields keep the original values only when the override is still the
// same product. A replaced product must not inherit the old seed price, photo,
// or description.
export function mergeProduct(base: Product, override?: Product): Product {
  if (!override) return base;
  const replaced = replacedProduct(base, override);
  return {
    ...base,
    ...override,
    price: filled(override.price) ? override.price : (replaced ? '' : base.price),
    orig: filled(override.orig) ? override.orig : (replaced ? '' : base.orig),
    desc: filled(override.desc) ? override.desc : (replaced ? (override.desc || '') : base.desc),
    mediaData: override.mediaData || (replaced ? override.mediaData : base.mediaData),
    mediaType: override.mediaData ? override.mediaType : (replaced ? override.mediaType : base.mediaType),
  };
}

export function catalogHasInlineMedia(products: Product[]): boolean {
  return products.some((p) => typeof p.mediaData === 'string' && p.mediaData.startsWith('data:'));
}
