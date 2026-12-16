// URL hygiene check (Task 1): every slug the site generates must be lowercase, hyphenated, free of numeric ids, query strings
// and double hyphens; stop words in a slug are reported. Run: node --import ./scripts/json-hook.mjs scripts/check-urls.mjs [--fail]
import { readdirSync, readFileSync } from 'node:fs';
import { states } from '../src/data/states.js';
import { cities } from '../src/data/cities.js';
import { allAreas } from '../src/data/areas.js';
import { allNearPages } from '../src/data/nearby.js';
import { servicePages } from '../src/data/service-pages.js';

const root = new URL('../', import.meta.url);
const routes = JSON.parse(readFileSync(new URL('src/data/routes.json', root), 'utf8'));
const blog = readdirSync(new URL('src/copy/blog/', root)).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => f.replace(/\.md$/, ''));
const STOP = new Set(['and', 'the', 'of', 'a', 'an', 'in', 'for', 'to', 'at', 'with', 'is', 'are']);

const groups = {
  states: states.map((s) => s.slug),
  cities: cities.map((c) => c.slug),
  areas: allAreas.map(({ area }) => area.slug),
  near: allNearPages.map(({ town }) => town.slug),
  services: servicePages.map((s) => s.slug),
  routes: routes.map((r) => r.slug),
  blog,
};
let hard = 0;
for (const [g, list] of Object.entries(groups)) {
  const bad = list.filter((s) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) || /^\d+$/.test(s) || s.length > 90);
  const stop = g === 'routes' || g === 'blog' ? [] : list.filter((s) => s.split('-').some((w) => STOP.has(w)));
  const long = list.filter((s) => s.length > 70).length;
  hard += bad.length;
  console.log(`${g.padEnd(9)} ${String(list.length).padStart(5)} slugs  invalid:${bad.length}  with stop words:${stop.length}  over 70 chars:${long}${bad.length ? '  e.g. ' + bad.slice(0, 3).join(', ') : ''}${stop.length ? '  stop e.g. ' + stop.slice(0, 3).join(', ') : ''}`);
}
const dup = (arr) => arr.length - new Set(arr).size;
console.log(`duplicate city slugs: ${dup(groups.cities)}, duplicate route slugs: ${dup(groups.routes)}, duplicate blog slugs: ${dup(groups.blog)}`);
if (hard && process.argv.includes('--fail')) process.exit(1);
