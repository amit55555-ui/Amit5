// Convert inline base64 product media into Cloudflare R2 objects.

const EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/ogg': '.ogv',
  'video/quicktime': '.mov',
};

export function isDataUrl(value) {
  return typeof value === 'string' && value.startsWith('data:');
}

export function parseDataUrl(dataUrl) {
  if (!isDataUrl(dataUrl)) return null;
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return null;
  const header = dataUrl.slice(5, comma);
  const payload = dataUrl.slice(comma + 1);
  const isBase64 = /;base64/i.test(header);
  const contentType = header.split(';')[0] || 'application/octet-stream';
  try {
    const bytes = isBase64
      ? Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))
      : new TextEncoder().encode(decodeURIComponent(payload));
    return { contentType, bytes };
  } catch {
    return null;
  }
}

export async function uploadDataUrl(bucket, dataUrl) {
  const parsed = parseDataUrl(dataUrl);
  if (!parsed) return null;
  const ext = EXT[parsed.contentType] || '';
  const key = `media/${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  await bucket.put(key, parsed.bytes, {
    httpMetadata: { contentType: parsed.contentType },
  });
  return {
    url: `/api/media/${key}`,
    type: parsed.contentType.startsWith('video/') ? 'video' : 'image',
  };
}

async function migrateProduct(bucket, product) {
  if (!product || !isDataUrl(product.mediaData)) {
    return { product, migrated: false };
  }
  const uploaded = await uploadDataUrl(bucket, product.mediaData);
  if (!uploaded) return { product, migrated: false, failed: true };
  return {
    product: { ...product, mediaData: uploaded.url, mediaType: uploaded.type },
    migrated: true,
  };
}

export async function migrateCatalogMedia(bucket, catalog) {
  const stats = { migrated: 0, failed: 0, skipped: 0 };
  const custom = [];
  for (const product of catalog.custom || []) {
    const result = await migrateProduct(bucket, product);
    custom.push(result.product);
    if (result.migrated) stats.migrated += 1;
    else if (result.failed) stats.failed += 1;
    else stats.skipped += 1;
  }

  const overrides = {};
  for (const [id, product] of Object.entries(catalog.overrides || {})) {
    const result = await migrateProduct(bucket, product);
    overrides[id] = result.product;
    if (result.migrated) stats.migrated += 1;
    else if (result.failed) stats.failed += 1;
    else stats.skipped += 1;
  }

  return {
    catalog: { ...catalog, custom, overrides },
    stats,
  };
}

export function catalogHasInlineMedia(catalog) {
  const products = [
    ...(catalog.custom || []),
    ...Object.values(catalog.overrides || {}),
  ];
  return products.some((p) => isDataUrl(p && p.mediaData));
}
