import { SITE } from '../config/site.js';
import { cities } from '../data/cities.js';
import { cityDisplay } from '../data/city-aliases.js';
import rateFacts from '../data/rate-facts.json';
import localAreas from '../data/local-areas.json';

/** Trim to a length without cutting a word. */
export function clip(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, '').trimEnd() + '…';
}

/** Title <= 60 chars: drop the brand suffix first, then clip. */
export function fitTitle(main, brand = SITE.name) {
  const full = `${main} | ${brand}`;
  return full.length <= 60 ? full : main.length <= 60 ? main : clip(main, 60);
}

// Year shown in titles. Taken from the build date, so a rebuild in January moves every generated title to the new year by itself.
export const SEO_YEAR = new Date().getFullYear();
const rs = (n) => `₹${n.toLocaleString('en-IN')}`;
/** The city's own 1 BHK Basic starting price (same figure as its price table), or undefined. */
const startPrice = (slug) => rateFacts[slug]?.near?.['1 BHK']?.basic;
const firstFit = (list, max = 60) => list.find((t) => t.length <= max);

// Fallback meta text. Override any of it per page with `title:` / `description:`
// in that page's markdown frontmatter.
export const homeMeta = () => ({
  title: fitTitle('Packers and Movers in South India'),
  description: clip(
    `Packers and movers across Andhra Pradesh, Telangana, Tamil Nadu, Karnataka and Kerala, with pages for ${cities.length} cities. Call ${SITE.phoneDisplay} or WhatsApp for a free quote.`,
    158
  ),
});

export const stateMeta = (s) => {
  const list = cities.filter((c) => c.state === s.slug);
  const n = list.length;
  const prices = list.map((c) => startPrice(c.slug)).filter(Boolean);
  const low = prices.length ? Math.min(...prices) : null;
  return {
    title: firstFit([
      `Packers and Movers in ${s.name} – ${n} Cities | ${SITE.name}`,
      `Packers and Movers in ${s.name} – ${n} Cities`,
      `Packers and Movers in ${s.name} | ${SITE.name}`,
    ]) ?? fitTitle(`Packers and Movers in ${s.name}`),
    description: firstFit(
      [
        `Packers and movers in ${n} ${s.name} cities${low ? `, 1 BHK from ${rs(low)}` : ''}. Open price list for every city, free survey, written quote, GST extra. Call ${SITE.phoneDisplay}.`,
        `Packers and movers in ${n} ${s.name} cities${low ? `, 1 BHK from ${rs(low)}` : ''}. City price lists, free survey, written quote, GST extra. Call ${SITE.phoneDisplay}.`,
      ],
      158
    ) ?? clip(`Packers and movers in ${n} ${s.name} cities. Free survey, written quote. Call ${SITE.phoneDisplay}.`, 158),
  };
};

/** Title of a city landing page: "Packers and Movers in {City} – 1 BHK from ₹{price} | PackersHub".
 *  v17.67: the price sits in the title as "1 BHK from ₹X" (what a searcher compares first), and the year was dropped so the
 *  title never goes stale and has room for the brand. {City} is written as in src/data/city-aliases.js (for example "Mysore (Mysuru)").
 *  The price is the city's own 1 BHK Basic rate from rate-facts.json (the same figure as its price table). Titles stay at 60 characters
 *  or fewer where possible: the brand goes first, then "1 BHK from" becomes "From".
 *  Nellore keeps the older "Price List" title on purpose (best-performing page in Search Console, Nov 2026).
 *  Any city can still override this with `title:` in its markdown (Bengaluru, Chennai, Hyderabad, Kochi and Visakhapatnam do). */
export const cityTitle = (c) => {
  const price = startPrice(c.slug);
  if (!price || c.slug === 'nellore') return `Packers and Movers ${c.name} | Price List — ${SITE.name}`;
  const n = cityDisplay(c);
  const p = rs(price);
  return (
    firstFit([
      `Packers and Movers in ${n} – 1 BHK from ${p} | ${SITE.name}`,
      `Packers and Movers in ${n} – 1 BHK from ${p}`,
      `Packers and Movers in ${n} – From ${p} | ${SITE.name}`,
      `Packers and Movers ${n} – From ${p} | ${SITE.name}`,
      `Packers and Movers ${n} – From ${p}`,
    ]) ?? fitTitle(`Packers and Movers ${n} – From ${p}`)
  );
};

const hashOf = (str) => [...str].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** Meta description of a city landing page. Four wordings, picked by the city's slug, so 100 cities do not all read the same.
 *  Every one leads with the city's own rates (1 BHK, 2 BHK, 3 BHK, 100 km), then the free survey and the written quote, and ends with the phone number.
 *  Two local area names (src/data/local-areas.json) go into one wording so searchers for a locality see their own place in the snippet. */
export const cityDescription = (c, max = 158) => {
  const card = rateFacts[c.slug];
  const p1 = card?.near?.['1 BHK']?.basic;
  const p2 = card?.near?.['2 BHK']?.basic;
  const p3 = card?.near?.['3 BHK']?.basic;
  const f100 = card?.far?.['1 BHK']?.['100'];
  const ph = SITE.phoneDisplay;
  if (!p1 || !p2) return placeDescription(`${c.name}, ${c.stateName}`, c.slug, max);
  const areas = (localAreas[c.slug] ?? []).slice(0, 2).map((a) => a.name);
  const opts = [
    `Packers and movers in ${c.name}, ${c.stateName}: 1 BHK from ${rs(p1)}, 2 BHK from ${rs(p2)}. Free survey, written quote, GST extra. Call ${ph}.`,
    `${c.name} price list: 1 BHK ${rs(p1)}, 2 BHK ${rs(p2)}${p3 ? `, 3 BHK ${rs(p3)}` : ''} (30 km, Basic plan). Free survey and written quote. Call ${ph}.`,
    areas.length === 2
      ? `Packers and movers in ${c.name} for ${areas[0]}, ${areas[1]} and more. 1 BHK from ${rs(p1)}, free survey, written quote, GST extra. Call ${ph}.`
      : `Local and intercity packers and movers in ${c.name} with a public rate card. 1 BHK from ${rs(p1)}, free survey, GST extra. Call ${ph}.`,
    f100
      ? `Book packers and movers in ${c.name}: 1 BHK from ${rs(p1)}, a 100 km move from ${rs(f100)}. Free survey and written quote, GST extra. Call ${ph}.`
      : `Book packers and movers in ${c.name}: 1 BHK from ${rs(p1)}, 2 BHK from ${rs(p2)}. Free survey and written quote, GST extra. Call ${ph}.`,
  ];
  const start = hashOf(c.slug) % opts.length;
  for (let i = 0; i < opts.length; i += 1) {
    const d = opts[(start + i) % opts.length];
    if (d.length <= max) return d;
  }
  return clip(opts[start], max);
};

/** Meta description for any place page: states the rate, the free survey and the written quote, and nothing the site does not already promise. */
export const placeDescription = (where, slug, max = 158) => {
  const price = startPrice(slug);
  return clip(
    `Compare packers and movers charges in ${where}${price ? `: 1 BHK from ${rs(price)}` : ''}. Free survey, written quote, GST extra. Call or WhatsApp ${SITE.name}.`,
    max
  );
};

export const cityMeta = (c) => ({
  title: cityTitle(c),
  description: cityDescription(c),
});

/** Title for an area page, 60 characters or fewer, never clipped mid-name: tries the rate-and-year wording first, then shorter ones. */
export function areaTitle(area, city) {
  const p = startPrice(city.slug);
  const y = `(${SEO_YEAR})`;
  const tries = [
    ...(p
      ? [
          `Packers and Movers in ${area.name}, ${city.name} ${y} – Rates from ${rs(p)}`,
          `Packers and Movers in ${area.name}, ${city.name} ${y} – From ${rs(p)}`,
        ]
      : []),
    `Packers and Movers in ${area.name}, ${city.name} ${y}`,
    `Packers and Movers in ${area.name}, ${city.name} | ${SITE.name}`,
    `Packers and Movers in ${area.name}, ${city.name}`,
    `Packers Movers ${area.name}, ${city.name} | ${SITE.name}`,
    `${area.name}, ${city.name} Packers and Movers`,
    `${area.name}, ${city.name} Movers | ${SITE.name}`,
    `${area.name}, ${city.name} Movers`,
  ];
  return tries.find((t) => t.length <= 60) ?? clip(`${area.name}, ${city.name}`, 60);
}

/** Meta description for an area page. Kept to 150 characters so the pincode the page inserts after the place name still fits in 160. */
export const areaDescription = (area, city) => placeDescription(`${area.name}, ${city.name}`, city.slug, 150);

/** Title for a city-to-city route page, 60 characters or fewer: "Packers and Movers {From} to {To} (2026) – Cost & Transit Time". */
export function routeTitle(route) {
  const y = `(${SEO_YEAR})`;
  const base = `Packers and Movers ${route.origin} to ${route.destination}`;
  return (
    firstFit([
      `${base} ${y} – Cost & Transit Time`,
      `${base} ${y} – Cost & Time`,
      `${base} ${y} – Cost`,
      `${base} ${y}`,
      `${route.origin} to ${route.destination} Packers and Movers ${y}`,
    ]) ?? `${route.origin} to ${route.destination} Packers and Movers (${route.distanceKm} km)`
  );
}
