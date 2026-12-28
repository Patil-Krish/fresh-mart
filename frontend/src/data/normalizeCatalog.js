import { getProductImageUrl, NEUTRAL_PLACEHOLDER } from './productImages.js';

const VARIANT_SUFFIX_REGEX = /(?:\s*(?:\((?:Select|Saver Pack|Hydro|Organic|[^)]+)\)|#\d+))+\s*$/gi;

/**
 * Remove trailing variant suffixes like "(Select)", "(Saver Pack)", "(Hydro)",
 * "(Organic)", "#<number>", and any trailing parenthesised tag.
 * Trims and collapses internal whitespace.
 */
export function getBaseName(name) {
  return String(name || '')
    .replace(VARIANT_SUFFIX_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getBaseKey(name) {
  return getBaseName(name).toLowerCase();
}

export function slugifyBaseName(baseName) {
  return getBaseName(baseName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Extract a human-readable variant label from the raw product name.
 */
export function extractVariantLabel(rawName, baseName) {
  const raw = String(rawName || '').trim();
  const remainder = raw.slice(baseName.length).trim();
  if (!remainder) return 'Standard';

  const cleaned = remainder
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned || 'Standard';
}

/**
 * Normalize a flat array of raw products (with duplicate suffix variants)
 * into a deduplicated array of base products with a `variants` array.
 */
export function normalizeProductsCatalog(rawProducts = []) {
  const groups = new Map();
  const priceConflicts = [];

  for (const item of rawProducts) {
    if (!item || !item.name) continue;
    // If already normalized (has variants array and baseName), pass through / merge safely
    if (Array.isArray(item.variants) && item.baseName) {
      const key = getBaseKey(item.baseName);
      if (!groups.has(key)) {
        groups.set(key, item);
      }
      continue;
    }

    const baseName = getBaseName(item.name);
    const key = baseName.toLowerCase();
    const baseId = slugifyBaseName(baseName) || String(item.id || item._id || key);
    const label = extractVariantLabel(item.name, baseName);
    const price = Number(item.price) || 0;
    const mrp = item.oldPrice && Number(item.oldPrice) > price ? Number(item.oldPrice) : null;
    const unit = item.unit || '/ unit';
    const stock = item.stock !== undefined ? Number(item.stock) : 50;

    if (!groups.has(key)) {
      const imageUrl = getProductImageUrl({ ...item, name: baseName });
      groups.set(key, {
        id: baseId,
        _id: item._id || baseId,
        baseName,
        name: baseName,
        category: item.category || 'grocery',
        description: item.description || '',
        imageUrl,
        image: imageUrl,
        rating: item.rating || 4.8,
        origin: item.origin || '',
        offer: item.offer || '',
        inStock: item.inStock !== false,
        variants: [],
      });
    }

    const group = groups.get(key);
    const sameLabelExisting = group.variants.find(
      (v) => v.label.toLowerCase() === label.toLowerCase()
    );

    if (sameLabelExisting) {
      if (sameLabelExisting.price !== price) {
        priceConflicts.push({
          baseName,
          label,
          prices: [sameLabelExisting.price, price],
        });
      }
    }

    const variantIndex = group.variants.length + 1;
    const variantSlug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'std';
    const variantId = item._id || item.id || `${baseId}--${variantSlug}-${variantIndex}`;

    group.variants.push({
      id: variantId,
      label: sameLabelExisting ? `${label} (${unit.replace(/^\/\s*/, '') || variantIndex})` : label,
      price,
      mrp,
      unit,
      stock,
      offer: item.offer || '',
    });

    // Keep highest rating & best description
    if (Number(item.rating) > Number(group.rating)) {
      group.rating = item.rating;
    }
    if (!group.description && item.description) {
      group.description = item.description;
    }
  }

  // Sort variants so Standard comes first, then by price ascending
  const normalized = Array.from(groups.values()).map((product) => {
    const sortedVariants = [...product.variants].sort((a, b) => {
      if (a.label === 'Standard' && b.label !== 'Standard') return -1;
      if (b.label === 'Standard' && a.label !== 'Standard') return 1;
      return a.price - b.price;
    });
    const minPrice = sortedVariants.length
      ? Math.min(...sortedVariants.map((v) => v.price))
      : 0;
    const first = sortedVariants[0] || { price: 0, mrp: null, unit: '/ unit' };

    return {
      ...product,
      variants: sortedVariants,
      minPrice,
      price: first.price,
      oldPrice: first.mrp,
      unit: first.unit,
    };
  });

  return { products: normalized, priceConflicts };
}

/**
 * Dev-only validation: warns on duplicate base names and products without an image.
 */
export function validateCatalogDev(products) {
  if (!import.meta.env?.DEV || !Array.isArray(products)) return;

  const seenBaseKeys = new Map();
  const missingImages = [];

  for (const p of products) {
    const key = getBaseKey(p.baseName || p.name);
    if (seenBaseKeys.has(key)) {
      console.warn(`[Catalog] Duplicate base product detected: "${p.baseName || p.name}"`);
    } else {
      seenBaseKeys.set(key, p.id);
    }

    const img = p.imageUrl || p.image;
    if (!img || img === NEUTRAL_PLACEHOLDER) {
      missingImages.push(p.baseName || p.name || p.id);
    }
  }

  if (missingImages.length > 0) {
    console.warn(`[Catalog] ${missingImages.length} product(s) have no image:`, missingImages.slice(0, 20));
  }
}
