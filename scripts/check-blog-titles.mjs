// Checks every blog post's <title> (seoTitle): 60 characters or fewer, unique, names the city, ends cleanly,
// and any "1 BHK from ₹X" is the same figure as the city's price table (src/data/rate-facts.json).
// Run: npm run check:blog-titles
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../src/copy/blog/', import.meta.url));
const rates = JSON.parse(readFileSync(new URL('../src/data/rate-facts.json', import.meta.url), 'utf8'));
const ALIAS = { bengaluru: ['Bangalore', 'Bengaluru'], mysuru: ['Mysore', 'Mysuru'], visakhapatnam: ['Visakhapatnam', 'Vizag'], kochi: ['Kochi', 'Cochin'], hubballi: ['Hubballi', 'Hubli'], mangaluru: ['Mangaluru', 'Mangalore'], belagavi: ['Belagavi', 'Belgaum'], kalaburagi: ['Kalaburagi', 'Gulbarga'], ballari: ['Ballari', 'Bellary'], vijayapura: ['Vijayapura', 'Bijapur'], shivamogga: ['Shivamogga', 'Shimoga'], tumakuru: ['Tumakuru', 'Tumkur'], hosapete: ['Hosapete', 'Hospet'] };
const DANGLING = /\b(and|or|of|the|for|in|to|a|an|with|from|at|on|by|what|how|why|your|you|is|are|that|this|do|does)$/i;
const field = (fm, k) => {
  const m = fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'));
  if (!m) return '';
  let v = m[1].trim();
  if (v.length > 1 && /^["']/.test(v) && v.at(-1) === v[0]) v = v.slice(1, -1);
  return v;
};

let n = 0, bad = 0;
const seen = new Map();
const fail = (f, msg) => { bad++; console.error(`  ${f}: ${msg}`); };
for (const f of readdirSync(dir).filter((x) => x.endsWith('.md') && !x.startsWith('_'))) {
  n++;
  const fm = readFileSync(join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1];
  const seo = field(fm, 'seoTitle');
  const slug = field(fm, 'citySlug');
  const city = field(fm, 'city');
  if (!seo) { fail(f, 'no seoTitle'); continue; }
  if (seo.length > 60) fail(f, `${seo.length} characters (max 60): ${seo}`);
  if (seen.has(seo)) fail(f, `same seoTitle as ${seen.get(seo)}: ${seo}`); else seen.set(seo, f);
  if (DANGLING.test(seo.replace(/[\s:,?–-]+$/, ''))) fail(f, `ends mid-phrase: ${seo}`);
  if ((seo.match(/\(/g) ?? []).length !== (seo.match(/\)/g) ?? []).length) fail(f, `unbalanced bracket: ${seo}`);
  if (seo.includes('&')) fail(f, `uses "&" instead of "and": ${seo}`);
  const names = [...(ALIAS[slug] ?? []), city];
  const isRoute = /^(Moving Routes|Route Guides)$/.test(field(fm, 'category'));
  if (!isRoute && !names.some((x) => seo.toLowerCase().includes(x.toLowerCase()))) fail(f, `city name missing: ${seo}`);
  const p = seo.match(/1 BHK from ₹([\d,]+)/);
  if (p) {
    const real = rates[slug]?.near?.['1 BHK']?.basic;
    if (Number(p[1].replace(/,/g, '')) !== real) fail(f, `price ₹${p[1]} is not the city price table figure (₹${real}): ${seo}`);
  }
}
console.log(`${n} blog titles checked, ${bad} problems.`);
process.exit(bad ? 1 : 0);
