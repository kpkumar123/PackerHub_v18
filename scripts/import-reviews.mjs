// Turns a CSV of REAL customer reviews into src/data/local-reviews.json and src/data/reviews.js.
//   node scripts/import-reviews.mjs docs/reviews-template.csv            (writes both files)
//   node scripts/import-reviews.mjs my-reviews.csv --dry-run              (checks only, writes nothing)
// CSV columns (header row required): name, city, area, rating, date, source, text
//   city  = city slug or name (nellore, "Visakhapatnam")      area = optional area slug, makes the review show on that area page
//   rating = whole number 1-5      date = YYYY-MM-DD      source = Google / WhatsApp / Form ...
//   text = the customer's own words, 40+ characters
//   route = optional, only when the move was between two places, e.g. "Nellore to Hyderabad" (shown as a tag on the review)
// Only import reviews you can show to anyone who asks (see docs/ADDING-REAL-REVIEWS.md). Nothing is generated here.
import { readFileSync, writeFileSync } from 'node:fs';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(
  "export async function load(u,c,n){ return u.endsWith('.json') ? n(u,{...c,importAttributes:{...c.importAttributes,type:'json'}}) : n(u,c); }"
));
const { cities } = await import('../src/data/cities.js');
const areas = JSON.parse(readFileSync(new URL('../src/data/local-areas.json', import.meta.url), 'utf8'));

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.error('usage: node scripts/import-reviews.mjs <reviews.csv> [--dry-run]'); process.exit(1); }

function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some((c) => c.trim())) rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell); if (row.some((c) => c.trim())) rows.push(row);
  return rows;
}

const rows = parseCsv(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const head = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
for (const need of ['name', 'city', 'rating', 'date', 'source', 'text']) if (!head.includes(need)) { console.error(`missing column: ${need}`); process.exit(1); }
const col = (r, n) => (r[head.indexOf(n)] ?? '').trim();

const errors = [], store = {}, flat = [];
rows.forEach((r, i) => {
  const line = i + 2, label = `row ${line}`;
  const cityKey = col(r, 'city').toLowerCase();
  const city = cities.find((c) => c.slug === cityKey || c.name.toLowerCase() === cityKey);
  if (!city) return errors.push(`${label}: unknown city "${col(r, 'city')}"`);
  const area = col(r, 'area').toLowerCase();
  if (area && !areas[city.slug]?.some((a) => a.slug === area)) return errors.push(`${label}: "${area}" is not an area of ${city.name}`);
  const rating = Number(col(r, 'rating'));
  const date = col(r, 'date');
  const text = col(r, 'text').replace(/\s+/g, ' ');
  if (!col(r, 'name')) errors.push(`${label}: name is empty`);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.push(`${label}: rating must be a whole number 1-5`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) errors.push(`${label}: date must be YYYY-MM-DD`);
  if (new Date(date) > new Date()) errors.push(`${label}: date is in the future`);
  if (text.length < 40) errors.push(`${label}: text needs 40+ characters (has ${text.length})`);
  if (!col(r, 'source')) errors.push(`${label}: source is empty (Google, WhatsApp, Form ...)`);
  const key = area ? `${city.slug}--${area}` : city.slug;
  const route = head.includes('route') ? col(r, 'route') : '';
  const entry = { name: col(r, 'name'), ...(route ? { route } : {}), ...(area ? { area: areas[city.slug].find((a) => a.slug === area).name } : {}), rating, date, source: col(r, 'source'), text };
  (store[key] ??= []).push(entry);
  flat.push({ name: entry.name, city: city.name, ...(route ? { route } : {}), rating, date, text });
});

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problem(s). Nothing written.`); process.exit(1); }
if (!flat.length) { console.error('The CSV has no review rows. Nothing written.'); process.exit(1); }

const avg = flat.reduce((t, r) => t + r.rating, 0) / flat.length;
console.log(`${flat.length} review(s) for ${Object.keys(store).length} page key(s), average ${avg.toFixed(2)}.`);
if (flat.length < 5) console.log('Fewer than 5 reviews: they show on the pages, but star rich results stay off until there are 5 or more.');
if (dry) { console.log('Dry run: nothing written.'); process.exit(0); }

writeFileSync(new URL('../src/data/local-reviews.json', import.meta.url), JSON.stringify(store, null, 2) + '\n');
writeFileSync(new URL('../src/data/reviews.js', import.meta.url),
  '// Real customer reviews, written by scripts/import-reviews.mjs from the owner\'s CSV.\n// Review schema and AggregateRating are emitted only when there are 5 or more reviews.\nexport const reviews = ' + JSON.stringify(flat, null, 2) + ';\n');
console.log('Wrote src/data/local-reviews.json and src/data/reviews.js. Now run npm run build.');
