// One definition of "a valid Indian mobile number" for every lead form (HeroQuoteForm.astro and QuoteForm.astro).
// Pure functions, no DOM, so scripts/test-phone.mjs can test them with plain node.
// The business phone and WhatsApp numbers are NOT here: they live in src/config/site.js (SITE.phone, SITE.whatsapp).

export const MOBILE_RE = /^[6-9]\d{9}$/;

// Both lead forms post here (system of record: src/server/api/lead.js).
export const LEAD_ENDPOINT = '/api/lead';

// 10-digit Indian mobile, starting 6-9. Accepts a pasted +91 / 91 / 0 prefix and removes it.
export const cleanPhone = (raw) => {
  let d = String(raw ?? '').replace(/\D/g, '');
  if (d.length > 10 && d.startsWith('91')) d = d.slice(2);
  else if (d.length > 10 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
};

export const isMobile = (raw) => MOBILE_RE.test(cleanPhone(raw));
