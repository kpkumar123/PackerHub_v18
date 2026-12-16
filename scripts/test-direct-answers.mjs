// Every direct answer must be 35 to 55 words for every city and route. Run: node --import ./scripts/json-hook.mjs scripts/test-direct-answers.mjs
import { readFileSync } from 'node:fs';
import { cities } from '../src/data/cities.js';
import { areasOf } from '../src/data/areas.js';
import { localAnswer, serviceAnswer, cityAnswer, routeAnswer, wordCount, MIN_WORDS, MAX_WORDS, cityKind, routeKind } from '../src/lib/direct-answers.js';

const kinds = ['price', 'cheap', 'areas', 'special', 'household', 'why', 'checklist', 'tips', 'door', 'routes', 'packing', 'process', 'cover', 'services', 'handles'];
let bad = 0, n = 0;
const num = (s) => `₹${s}`;
for (const c of cities) {
  const md = readFileSync(new URL(`../src/copy/cities/${c.slug}.md`, import.meta.url), 'utf8');
  const m = /\|\s*1 BHK\s*\|\s*₹([\d,]+)\s*\|\s*₹([\d,]+)\s*\|\s*₹([\d,]+)\s*\|/.exec(md);
  const ctx = { name: c.name, basic: m && num(m[1]), full: m && num(m[2]), premium: m && num(m[3]), areaCount: areasOf(c).length, routeCount: 3, routeNames: ['Nellore to Chennai', 'Nellore to Hyderabad', 'Tirupati to Chennai'], cityCount: 100 };
  for (const variant of [ctx, { ...ctx, routeCount: 0, routeNames: [] }, { ...ctx, basic: null }]) {
    for (const k of kinds) {
      const t = cityAnswer(k, variant);
      n++;
      const w = wordCount(t);
      if (w < MIN_WORDS || w > MAX_WORDS) { bad++; if (bad < 15) console.log(`FAIL city ${c.slug} ${k}: ${w} words`); }
    }
  }
}
const routes = JSON.parse(readFileSync(new URL('../src/data/routes.json', import.meta.url), 'utf8'));
for (const r of routes) {
  const ctx = { from: r.origin, to: r.destination, distanceKm: r.distanceKm, transitTime: r.transitTime, highwayCorridor: r.highwayCorridor, truck: r.recommendedTruck, basic: '₹17,700', full: '₹23,900', premium: '₹29,200', car: '₹12,400', bike: '₹4,900' };
  for (const k of ['glance', 'cost', 'truck', 'leaving', 'arriving', 'corridor', 'runs', 'vehicles', 'best', 'cover']) {
    const t = routeAnswer(k, ctx);
    n++;
    const w = wordCount(t);
    if (w < MIN_WORDS || w > MAX_WORDS) { bad++; if (bad < 30) console.log(`FAIL route ${r.slug} ${k}: ${w} words`); }
  }
}
for (const c of cities) {
  const base = { place: `Stonehousepeta, ${c.name}`, city: c.name, stateName: c.stateName ?? 'Andhra Pradesh', basic: '₹6,000', full: '₹8,100', premium: '₹9,900', pin: '524002', others: 14 };
  for (const v of [base, { ...base, pin: '' }, { ...base, basic: '', full: '', premium: '' }]) {
    for (const k of ['about', 'facts', 'price', 'plan', 'more']) {
      const t = localAnswer(k, v); n++; const w = wordCount(t);
      if (w < MIN_WORDS || w > MAX_WORDS) { bad++; if (bad < 30) console.log(`FAIL local ${c.slug} ${k}: ${w} words`); }
    }
  }
}
for (const nm of ['Home shifting', 'Office relocation', 'International relocation', 'Intercity shifting', 'Local shifting', 'Car transport', 'Bike transport']) {
  for (const k of ['includes', 'works', 'inputs', 'where']) {
    const t = serviceAnswer(k, { name: nm, shortName: nm.toLowerCase(), steps: 5 }); n++; const w = wordCount(t);
    if (w < MIN_WORDS || w > MAX_WORDS) { bad++; console.log(`FAIL service ${nm} ${k}: ${w} words`); }
  }
}
// heading -> kind wiring
const probes = [['How much do packers and movers charge in Nellore?', 'price'], ['Which 15 areas in Nellore does PackersHub cover?', 'areas'], ['How does household shifting Nellore work: flats?', 'household'], ['How far is A from B, and how long does a move take?', null]];
for (const [h, k] of probes) if (k && cityKind(h) !== k) { bad++; console.log(`FAIL kind ${h} -> ${cityKind(h)}`); }
if (routeKind('How far is A from B, and how long does a move take?') !== 'glance') { bad++; console.log('FAIL routeKind glance'); }
console.log(`${n} answers checked, ${bad} outside ${MIN_WORDS}-${MAX_WORDS} words or mis-wired`);
process.exit(bad ? 1 : 0);
