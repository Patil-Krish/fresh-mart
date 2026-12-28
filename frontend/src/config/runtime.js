const RAW_API_BASE = (import.meta.env?.VITE_API_BASE || '').trim().replace(/\/+$/, '');
const RAW_BASE_URL = import.meta.env?.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE_URL.endsWith('/') ? RAW_BASE_URL : `${RAW_BASE_URL}/`;

export function apiUrl(path) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return RAW_API_BASE ? `${RAW_API_BASE}${clean}` : clean;
}

export function assetUrl(url) {
  if (!url || typeof url !== 'string') {
    return `${BASE_PREFIX}image/placeholder-product.svg`;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return `${BASE_PREFIX}image/placeholder-product.svg`;
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const withoutBase =
    BASE_PREFIX !== '/' && trimmed.startsWith(BASE_PREFIX)
      ? trimmed.slice(BASE_PREFIX.length)
      : trimmed.replace(/^\/+/, '');
  return `${BASE_PREFIX}${withoutBase}`;
}
