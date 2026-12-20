import type { Product } from '@/types';

const filled = (value?: string | null) => !!(value && String(value).trim());

// Apply an admin override on top of a built-in product, but keep the original
// price, photo and description when the edited copy left those fields empty.
export function mergeProduct(base: Product, override?: Product): Product {
  if (!override) return base;
  return {
    ...base,
    ...override,
    price: filled(override.price) ? override.price : base.price,
    orig: filled(override.orig) ? override.orig : base.orig,
    desc: filled(override.desc) ? override.desc : base.desc,
    mediaData: override.mediaData || base.mediaData,
    mediaType: override.mediaData ? override.mediaType : base.mediaType,
  };
}

export function catalogHasInlineMedia(products: Product[]): boolean {
  return products.some((p) => typeof p.mediaData === 'string' && p.mediaData.startsWith('data:'));
}
