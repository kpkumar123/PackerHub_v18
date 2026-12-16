// Rewrites the generic section headings of the city and route Markdown files into the questions people type into
// Google, ChatGPT and Perplexity (Task 2 of the SEO/GEO upgrade). It is idempotent: a heading that is already a
// question, or that no rule knows, is left alone. Keyword phrases that the 42-keyword city check needs
// ("household shifting nellore", "door to door relocation services", "cheap packers and movers" ...) are kept word for word.
// Run: node scripts/questionize-headings.mjs [--dry]      then: npm run check:city-keywords
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { cities } from '../src/data/cities.js';

const dry = process.argv.includes('--dry');
const root = new URL('../', import.meta.url);
const names = cities.map((x) => x.name);
// lower-case a Title Case phrase but keep city names as they are
const lc1 = (s) => { const low = s.toLowerCase(); return names.reduce((t, n) => t.split(n.toLowerCase()).join(n), low); };
const unknown = new Map();

function cityRules(c) {
  return [
    [/^(\d+) Areas We Cover in .+$/, (m) => `Which ${m[1]} areas in ${c} does PackersHub cover?`],
    [/^Areas We Cover in .+$/, () => `Which areas in ${c} does PackersHub cover?`],
    [/^Movers Rates in .+: The Price List$/, () => `How much do packers and movers charge in ${c}?`],
    [/^Cheap Packers and Movers in .+: Keeping the Bill Down$/, () => `How do I find cheap packers and movers in ${c} and keep the bill down?`],
    [/^Why .+ Families (Pick|Choose) (PackersHub|Us)$/, (m) => `Why do ${c} families ${m[1].toLowerCase()} ${m[2] === 'Us' ? 'us' : 'PackersHub'}?`],
    [/^Why people (choose|pick|book) (PackersHub|us)$/, () => `Why do people in ${c} choose PackersHub?`],
    [/^Why (families choose PackersHub|transfer families trust us)$/, () => `Why do families in ${c} choose PackersHub?`],
    [/^Moving-Day Checklist for .+$/, () => `What should I check before moving day in ${c}?`],
    [/^Door to Door Relocation Services from .+$/, () => `Do you offer door to door relocation services from ${c}?`],
    [/^Long Distance Movers Near Me: Popular Routes from .+$/, () => `Where can I find long distance movers near me for popular routes from ${c}?`],
    [/^Popular Routes from .+$/i, () => `Which routes from ${c} are the most popular?`],
    [/^Careful Packing and Delivery in .+$/, () => `How does PackersHub pack and deliver carefully in ${c}?`],
    [/^Household Shifting [^:]+: (.+)$/, (m) => `How does household shifting ${c} work: ${lc1(m[1])}?`],
    [/^Household Shifting [^:]+$/, () => `How does household shifting ${c} work?`],
    [/^(How a Move Works|How a move works|How It Works|How We Work|Our Process|Our Steps)$/i, () => `How does a move with PackersHub work in ${c}?`],
    [/^(Before moving day|A few tips before moving day)$/i, () => `What should I do before moving day in ${c}?`],
    [/^Cover and Claims$/, () => `How do cover and claims work for a move in ${c}?`],
    [/^What we move$/, () => `What does PackersHub move in ${c}?`],
    [/^What we handle in .+$/, () => `What does PackersHub handle in ${c}?`],
    [/^Offices, Shops and Vehicles$/, () => `Does PackersHub move offices, shops and vehicles in ${c}?`],
    [/^Resorts, Estates and Vehicles$/, () => `Does PackersHub move resorts, estates and vehicles in ${c}?`],
    [/^Furniture Shifting for Family Homes$/, () => `How does PackersHub handle furniture shifting for family homes in ${c}?`],
    [/^Offices, (.+) and Storage in .+$/, (m) => `Does PackersHub move offices, ${m[1].toLowerCase()} and storage in ${c}?`],
    [/^What We Move in .+$/i, () => `What does PackersHub move in ${c}?`],
    [/^(What we do in|What PackersHub does in|PackersHub in) .+( at a glance)?$/i, () => `What does PackersHub do in ${c}?`],
    [/^(Movers in .+: Our Services|Our services in .+|Services in .+)$/i, () => `Which moving services does PackersHub offer in ${c}?`],
    [/^(Movers Charges in .+|Movers price list for .+|Movers Price List in .+)$/i, () => `How much do packers and movers charge in ${c}?`],
    [/^(\d+ .+ Areas We Cover|.+ areas we (cover|serve)|.+ localities we cover|Areas in .+ we cover)$/i, () => `Which areas in ${c} does PackersHub cover?`],
    [/^Tips for an? .+ Move$/i, () => `What tips help with a move in ${c}?`],
    [/^House Shifting in .+$/i, () => `What is special about house shifting in ${c}?`],
    [/^Why .+$/, () => `Why choose PackersHub for a move in ${c}?`],
  ];
}

function routeRules(a, b) {
  return [
    [/^.+ to .+ at a glance$/, () => `How far is ${a} from ${b}, and how long does a move take?`],
    [/^What .+ to .+ shifting charges look like$/, () => `How much does shifting from ${a} to ${b} cost?`],
    [/^Choosing the right truck$/, () => `Which truck do I need to move from ${a} to ${b}?`],
    [/^Choosing the right vehicle for .+$/, () => `Which truck do I need to move from ${a} to ${b}?`],
    [/^Truck sizes for the .+ run$/, () => `Which truck do I need to move from ${a} to ${b}?`],
    [/^Which vehicle for .+$/, () => `Which truck do I need to move from ${a} to ${b}?`],
    [/^Leaving .+$/, () => `What should I know about leaving ${a}?`],
    [/^Arriving in .+$/, () => `What should I know about arriving in ${b}?`],
    [/^Why this corridor shapes your move$/, () => `How does the ${a} to ${b} corridor shape my move?`],
    [/^How the move runs$/, () => `How does a move from ${a} to ${b} run, step by step?`],
    [/^Car and bike transport from .+$/, () => `How much does car and bike transport from ${a} to ${b} cost?`],
    [/^Best time to move$/, () => `What is the best time to move from ${a} to ${b}?`],
    [/^Insurance, paperwork and payment$/, () => `What about insurance, paperwork and payment for a move from ${a} to ${b}?`],
  ];
}

function rewrite(text, rules, tag) {
  let n = 0;
  const out = text.split('\n').map((line) => {
    const h = /^## (.+?)\s*$/.exec(line);
    if (!h) return line;
    const t = h[1];
    if (t.endsWith('?') || /^Get a Free Survey/i.test(t)) return line;
    for (const [re, fn] of rules) {
      const m = re.exec(t);
      if (m) { n++; return `## ${fn(m)}`; }
    }
    unknown.set(`${tag}: ${t.replace(/\b[A-Z][a-z]+\b/g, 'X')}`, (unknown.get(`${tag}: ${t.replace(/\b[A-Z][a-z]+\b/g, 'X')}`) ?? 0) + 1);
    return line;
  }).join('\n');
  return [out, n];
}

let total = 0;
for (const c of cities) {
  const f = new URL(`src/copy/cities/${c.slug}.md`, root);
  const [out, n] = rewrite(readFileSync(f, 'utf8'), cityRules(c.name), 'city');
  total += n;
  if (!dry && n) writeFileSync(f, out);
}
for (const dir of ['src/copy/routes/', 'scripts/route-src/']) {
  for (const file of readdirSync(new URL(dir, root)).filter((x) => x.startsWith('packers-and-movers-') && x.endsWith('.md'))) {
    const m = /^packers-and-movers-(.+)-to-(.+)\.md$/.exec(file);
    const nm = (slug) => cities.find((c) => c.slug === slug)?.name ?? slug;
    const f = new URL(dir + file, root);
    const [out, n] = rewrite(readFileSync(f, 'utf8'), routeRules(nm(m[1]), nm(m[2])), 'route');
    total += n;
    if (!dry && n) writeFileSync(f, out);
  }
}
console.log(`${dry ? 'would rewrite' : 'rewrote'} ${total} headings`);
for (const [k, v] of [...unknown].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`  left as is (${v}x) ${k}`);
