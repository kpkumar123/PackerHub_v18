// Image lookup for <Img>. The manifest is written by scripts/optimize-images.mjs (npm run optimize:images, also run by dev and build).
// If the manifest or an entry is missing, imageInfo() returns null and <Img> shows the plain image, exactly as before.
const files = import.meta.glob('../data/image-manifest.json', { eager: true, import: 'default' });
const manifest = Object.values(files)[0] || {};

const clean = (src) => {
  if (!src || typeof src !== 'string') return '';
  let s = src.trim().split('?')[0].split('#')[0];
  if (/^https?:\/\//i.test(s)) return '';        // other websites: we cannot optimize those
  if (!s.startsWith('/')) s = '/' + s;
  try { s = decodeURI(s); } catch { /* keep as is */ }
  return s;
};

export function imageInfo(src) {
  const info = manifest[clean(src)];
  return info && info.fallback ? info : null;
}

export const srcset = (list) => (list || []).map((v) => `${v.url} ${v.w}w`).join(', ');

/**
 * A descriptive alt text built from what we know when a page forgot to give one: the file name ("packers-and-movers-ponnani.webp")
 * and, when passed, the place ("Ponnani, Kerala"). Used by <Img> only for non-decorative pictures with an empty alt.
 */
export function altFromSrc(src, where = '') {
  const file = String(src || '').split('?')[0].split('#')[0].split('/').pop() || '';
  const words = file.replace(/\.[a-z0-9]+$/i, '').replace(/^packers-and-movers-/, '').replace(/[-_]+/g, ' ').trim();
  const place = where || (words && words !== 'packers and movers' ? words.replace(/\b\w/g, (m) => m.toUpperCase()) : '');
  return place ? `PackersHub packers and movers team at work in ${place}` : 'PackersHub packers and movers team packing and loading household goods';
}
