// Keyword-cannibalization guard (v17.69). Run: npm run check:seo-conflicts
// Hard failures (exit 1): two pricing guides for one place, two city pages with the same title, a blog title identical to a city page title,
// a city or route blog post whose slug does not carry its city, a pricing guide title with no price wording.
// Warnings (exit 0): a route guide that links to no route page, a blog title that starts with the city page's own head phrase.
import { register } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
register('data:text/javascript,' + encodeURIComponent(
  "export async function load(u,c,n){ return u.endsWith('.json') ? n(u,{...c,importAttributes:{...c.importAttributes,type:'json'}}) : n(u,c); }"
));
const { cities } = await import('../src/data/cities.js');
const { cityTitle } = await import('../src/lib/seo.js');
const routes = JSON.parse(readFileSync(new URL('../src/data/routes.json', import.meta.url), 'utf8'));

const dir = new URL('../src/copy/blog/', import.meta.url);
const field = (fm, k) => { const m = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm')); if (!m) return ''; let v = m[1].trim(); if (v.length > 1 && /^["']/.test(v) && v.at(-1) === v[0]) v = v.slice(1, -1); return v; };
// Old or alternative names of a place: one place, one pricing guide.
const SAME = { alleppey: 'alappuzha', 'alleppey-commercial': 'alappuzha', bangalore: 'bengaluru', mysore: 'mysuru', hubli: 'hubballi', mangalore: 'mangaluru', belgaum: 'belagavi', gulbarga: 'kalaburagi', bellary: 'ballari', bijapur: 'vijayapura', shimoga: 'shivamogga', tumkur: 'tumakuru', hospet: 'hosapete', vizag: 'visakhapatnam', cochin: 'kochi', trivandrum: 'thiruvananthapuram' };
const place = (s) => SAME[s] ?? s;
const WORDS = (slug) => [slug, ...Object.entries(SAME).filter(([, v]) => v === slug).map(([k]) => k)];

const posts = readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => {
  const fm = readFileSync(new URL(f, dir), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1];
  return { slug: f.slice(0, -3), seo: field(fm, 'seoTitle'), cat: field(fm, 'category'), city: field(fm, 'citySlug') };
});

const errors = [], warns = [];
const fail = (m) => errors.push(m), warn = (m) => warns.push(m);

// 1. one pricing guide per place
const priceBy = new Map();
for (const p of posts.filter((x) => x.cat === 'Pricing Guides')) {
  const k = place(p.city);
  priceBy.set(k, [...(priceBy.get(k) ?? []), p.slug]);
}
for (const [k, v] of priceBy) if (v.length > 1) fail(`${k}: ${v.length} pricing guides compete for the same price queries: ${v.join(', ')}. Keep one and 301 the others (public/_redirects).`);

// 2. pricing guide titles carry price wording; no blog title equals a city page title
const PRICE = /(cost|price|pricing|charges|rates?|quote)/i;
for (const p of posts.filter((x) => x.cat === 'Pricing Guides')) if (!PRICE.test(p.seo) && !p.seo.includes('₹')) fail(`${p.slug}: pricing guide title has no price wording: ${p.seo}`);
const cityTitles = new Map();
for (const c of cities) {
  const t = cityTitle(c);
  if (cityTitles.has(t)) fail(`${c.slug}: same page title as ${cityTitles.get(t)}: ${t}`); else cityTitles.set(t, c.slug);
}
for (const p of posts) if (cityTitles.has(p.seo)) fail(`${p.slug}: blog title is identical to the ${cityTitles.get(p.seo)} city page title`);

// 3. slugs carry the city; route guides start with their origin
const ROUTE = /^(Moving Routes|Route Guides)$/;
for (const p of posts) {
  if (!p.city || !cities.some((c) => place(p.city) === c.slug)) continue;
  const words = WORDS(place(p.city));
  const has = (s) => words.some((w) => new RegExp(`(^|-)${w}(-|$)`).test(s));
  if (ROUTE.test(p.cat)) { if (!words.some((w) => p.slug.startsWith(w + '-'))) fail(`${p.slug}: route guide slug does not start with its origin city (${p.city})`); }
  else if (!has(p.slug)) fail(`${p.slug}: slug does not carry the city name (${p.city})`);
}

// 4. warnings
const routeOrigins = new Set(routes.map((r) => r.slug.split('-to-')[0].replace('packers-and-movers-', '')));
for (const p of posts.filter((x) => ROUTE.test(x.cat))) if (!routeOrigins.has(place(p.city))) warn(`${p.slug}: no route page starts in ${p.city}, so the guide links to none`);
for (const c of cities) {
  const head = `packers and movers in ${c.name}`.toLowerCase();
  for (const p of posts.filter((x) => x.city === c.slug && x.cat === 'Pricing Guides')) if (p.seo.toLowerCase().startsWith(head)) warn(`${p.slug}: pricing guide title starts with the city page's own head phrase`);
}

for (const w of warns) console.warn('  warn: ' + w);
for (const e of errors) console.error('  FAIL: ' + e);
console.log(`check-seo-conflicts: ${posts.length} blog posts, ${cities.length} city titles, ${errors.length} problem(s), ${warns.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
