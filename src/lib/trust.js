// Turns src/data/trust.js and src/data/partners.js into the badges shown on the site. A badge exists only when its data does.
import { SITE, mapHref } from '../config/site.js';
import { trust } from '../data/trust.js';
import { partners } from '../data/partners.js';
import { reviews } from '../data/reviews.js';

export const GST_PORTAL = 'https://services.gst.gov.in/services/searchtp';
const today = () => new Date().toISOString().slice(0, 10);
const validNow = (till) => !till || till >= today();

export const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** Badges for PackersHub itself. [{ key, label, detail, state: 'verified' | 'listed', href?, icon }] */
export function companyBadges() {
  const out = [];
  if (trust.gstin && GSTIN_RE.test(trust.gstin)) {
    out.push({
      key: 'gst',
      label: trust.gstVerified ? 'GST verified' : 'GST registered',
      detail: trust.gstin + (trust.gstVerified && trust.gstVerifiedOn ? ` (checked ${trust.gstVerifiedOn})` : ''),
      state: trust.gstVerified ? 'verified' : 'listed',
      href: GST_PORTAL,
      icon: 'badge',
    });
  }
  const i = trust.iba;
  if (i.status === 'approved' && i.memberNo && validNow(i.validTill)) {
    out.push({ key: 'iba', label: 'IBA approved', detail: `No. ${i.memberNo}${i.validTill ? `, valid till ${i.validTill}` : ''}`, state: 'verified', href: i.verifyUrl || undefined, icon: 'shield' });
  } else if (i.status === 'applied') {
    out.push({ key: 'iba', label: 'IBA approval applied', detail: 'Pending, not yet approved', state: 'listed', icon: 'shield' });
  }
  out.push({ key: 'office', label: 'Office you can visit', detail: `${SITE.address.street}, ${SITE.address.locality}, ${SITE.address.postalCode}`, state: 'verified', href: mapHref(), icon: 'pin' });
  if (reviews.length > 0) out.push({ key: 'reviews', label: `${reviews.length} customer review${reviews.length === 1 ? '' : 's'}`, detail: 'Real customers, with dates', state: 'verified', href: '/trust/#reviews', icon: 'check' });
  return out;
}

const partnerOk = (p) => p.active !== false && /^[6-9]\d{9}$/.test(String(p.phone || '').replace(/\D/g, '').slice(-10));
export const activePartners = () => partners.filter(partnerOk);

/** Badges for one partner. */
export function partnerBadges(p) {
  const out = [];
  if (p.gstin && GSTIN_RE.test(p.gstin)) out.push({ key: 'gst', label: p.gstVerified ? 'GST verified' : 'GST registered', detail: p.gstin, state: p.gstVerified ? 'verified' : 'listed', href: GST_PORTAL });
  if (p.ibaMemberNo && validNow(p.ibaValidTill)) out.push({ key: 'iba', label: 'IBA approved', detail: `No. ${p.ibaMemberNo}${p.ibaValidTill ? `, valid till ${p.ibaValidTill}` : ''}`, state: 'verified' });
  if (p.address) out.push({ key: 'office', label: 'Office address', detail: p.address, state: 'verified' });
  return out;
}

/** Verified partners that cover a city (by city slug or state). */
export const partnersFor = (city) => activePartners().filter((p) => (p.cities || []).includes(city.slug));

/**
 * Items for the compact trust bar under the hero. [{ icon, label, detail?, href? }], at most 4.
 * Order: Google rating (only with real data) > IBA / GST (only with real data) > owner-confirmed promises > standard facts the site already states.
 * Nothing is generated: with no data filled in, the bar shows only the standard items.
 */
export function trustBar() {
  const out = [];
  const g = trust.google || {};
  const rating = Number(g.rating);
  const count = Number(g.reviewCount);
  if (rating >= 1 && rating <= 5 && count > 0) {
    const moves = Number(trust.movesCompleted);
    out.push({
      icon: 'check',
      label: `${rating.toFixed(1)}/5 \u2605 Google rating`,
      detail: moves > 0 ? `${moves.toLocaleString('en-IN')}+ moves` : `${count.toLocaleString('en-IN')} reviews`,
      href: g.url || undefined,
    });
  }
  const gst = companyBadges().find((b) => b.key === 'gst');
  const iba = companyBadges().find((b) => b.key === 'iba' && b.state === 'verified');
  if (gst || iba) out.push({ icon: 'badge', label: [iba && 'IBA approved', gst && 'GST registered'].filter(Boolean).join(' & '), href: '/trust/' });
  for (const p of trust.promises || []) if (String(p).trim()) out.push({ icon: 'clock', label: String(p).trim() });
  const standard = [
    { icon: 'shield', label: 'Zero spam calls guarantee', href: '/privacy/' },
    { icon: 'badge', label: 'GST invoice and written quote', href: '/trust/' },
    { icon: 'truck', label: 'Transit insurance on selected moves', href: '/transit-insurance-and-claims/' },
    { icon: 'video', label: 'Free survey or AI video survey', href: '/ai-video-survey/' },
  ];
  return [...out, ...standard].slice(0, 4);
}
