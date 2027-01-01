import type { Product } from '@/types';

export function isHttpUrl(link?: string | null): boolean {
  try {
    const url = new URL(String(link || '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hasPrice(product: Pick<Product, 'price'>): boolean {
  return !!(product.price && String(product.price).trim());
}

export function isStorefrontReady(product: Product): boolean {
  return isHttpUrl(product.link);
}
