import { assetUrl } from '../config/runtime.js';

export const NEUTRAL_PLACEHOLDER = assetUrl('/image/placeholder-product.svg');

/**
 * Strip variant suffixes like "(Select)", "(Saver Pack)", "(Hydro)", "(Organic)", and "#N"
 * so variants inherit their base product's image.
 */
export function stripVariantSuffix(name) {
  return String(name || '')
    .replace(/\s*\((Select|Saver Pack|Hydro|Organic)\)/gi, '')
    .replace(/\s*#\d+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Create a stable URL-safe slug from a product name.
 */
export function toProductSlug(name) {
  return stripVariantSuffix(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isUsableImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes('loremflickr.com') ||
    trimmed.includes('freshmart-logo.svg') ||
    trimmed.includes('placeholder-product.svg') ||
    trimmed.includes('photo-1596797038530-2c107229654b')
  ) {
    return false;
  }
  return true;
}

function normalizeLocalPath(url) {
  if (!url) return NEUTRAL_PLACEHOLDER;
  return assetUrl(url);
}

// Lookup tables keyed by product ID and base-product slug (populated lazily)
const PRODUCT_IMAGE_BY_ID = new Map();
const PRODUCT_IMAGE_BY_SLUG = new Map();

export function registerCatalogImages(products = []) {
  for (const item of products) {
    const rawImg = item.imageUrl || item.image;
    if (!isUsableImageUrl(rawImg)) continue;
    const normalized = normalizeLocalPath(rawImg);

    const id = item.id || item._id;
    if (id && !PRODUCT_IMAGE_BY_ID.has(id)) {
      PRODUCT_IMAGE_BY_ID.set(id, normalized);
    }

    const baseSlug = toProductSlug(item.baseName || item.name);
    if (baseSlug && !PRODUCT_IMAGE_BY_SLUG.has(baseSlug)) {
      PRODUCT_IMAGE_BY_SLUG.set(baseSlug, normalized);
    }
  }
}

/**
 * Resolve a product's imageUrl deterministically by stable product.id or base-product slug.
 * Never assigns by array index, category, or random.
 * Falls back to NEUTRAL_PLACEHOLDER when missing.
 */
export function getProductImageUrl(product) {
  if (!product) return NEUTRAL_PLACEHOLDER;

  const id = product.id || product._id;
  if (id && PRODUCT_IMAGE_BY_ID.has(id)) {
    return PRODUCT_IMAGE_BY_ID.get(id);
  }

  const baseSlug = toProductSlug(product.name);
  if (baseSlug && PRODUCT_IMAGE_BY_SLUG.has(baseSlug)) {
    return PRODUCT_IMAGE_BY_SLUG.get(baseSlug);
  }

  if (isUsableImageUrl(product.imageUrl)) {
    return normalizeLocalPath(product.imageUrl);
  }

  if (isUsableImageUrl(product.image)) {
    return normalizeLocalPath(product.image);
  }

  return NEUTRAL_PLACEHOLDER;
}

/**
 * Dev-only validation: warns on products with missing images and on any imageUrl
 * shared by more than 3 distinct base products.
 */
export function validateProductImagesDev(products) {
  if (!import.meta.env?.DEV || !Array.isArray(products)) return;

  const missingProducts = [];
  const imageToBaseSlugs = new Map();

  for (const product of products) {
    const baseSlug = toProductSlug(product.name);
    const resolved = getProductImageUrl(product);

    if (!resolved || resolved === NEUTRAL_PLACEHOLDER) {
      missingProducts.push(product.name || product.id || product._id || 'unknown');
      continue;
    }

    if (!imageToBaseSlugs.has(resolved)) {
      imageToBaseSlugs.set(resolved, new Set());
    }
    if (baseSlug) {
      imageToBaseSlugs.get(resolved).add(baseSlug);
    }
  }

  if (missingProducts.length > 0) {
    console.warn(
      `[ProductImages] ${missingProducts.length} product(s) have no image and will show placeholder:`,
      missingProducts.slice(0, 20)
    );
  }

  for (const [imageUrl, slugs] of imageToBaseSlugs.entries()) {
    if (slugs.size > 3) {
      console.warn(
        `[ProductImages] imageUrl "${imageUrl}" is shared by ${slugs.size} base products (> 3):`,
        Array.from(slugs).slice(0, 10)
      );
    }
  }
}
