// Direct answers (AEO): a 35 to 55 word, self-contained answer placed right under a question heading, before any table
// or long paragraph, so Google featured snippets and AI answers can lift it word for word.
// Every number comes from site data passed in by the page (price table, route facts, area and route counts); nothing is typed twice.
// Pure functions with no Vite imports, so scripts/test-direct-answers.mjs can run them in plain Node.
import { SITE } from '../config/site.js';

const PH = SITE.phoneDisplay;
export const MIN_WORDS = 35;
export const MAX_WORDS = 55;
export const wordCount = (s) => String(s).replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
const strip = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const when = (t) => (/^same day$/i.test(t) ? 'the same day' : `in ${String(t).replace(/(\d)\s*-\s*(\d)/, '$1 to $2')}`);
const list = (a) => (a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

// ---------- city pages ----------
// Heading text (after the question rewrite) -> kind. First match wins.
const CITY_KINDS = [
  ['price', /how much do packers and movers charge/i],
  ['cheap', /cheap packers and movers/i],
  ['areas', /which (\d+ )?areas in .+ (does|do) packershub cover/i],
  ['special', /what is special about house shifting/i],
  ['household', /household shifting/i],
  ['why', /^why (do|choose)/i],
  ['checklist', /(check before moving day|do before moving day)/i],
  ['door', /door to door relocation services/i],
  ['routes', /(routes from|popular routes)/i],
  ['packing', /pack and deliver carefully/i],
  ['process', /how does a move with packershub work/i],
  ['cover', /cover and claims/i],
  ['services', /which moving services does packershub offer/i],
  ['handles', /(what does packershub (move|handle|do) in|does packershub move)/i],
  ['tips', /what tips help with a move/i],
];
export const cityKind = (heading) => CITY_KINDS.find(([, re]) => re.test(strip(heading)))?.[0] ?? null;

/** c = { name, basic, full, premium, areaCount, routeNames: string[], routeCount, services: string[] } */
export function cityAnswer(kind, c) {
  const from = c.basic ? `a 1 BHK move up to 30 km starts at ${c.basic} on the Basic plan` : 'the price depends on the size of the move';
  switch (kind) {
    case 'price':
      return c.basic
        ? `A 1 BHK move up to 30 km in ${c.name} starts at ${c.basic} on the Basic plan, ${c.full} with Fully Packing and ${c.premium} with Premium. GST is charged extra. PackersHub sends the final written quote after a free survey, so you know the amount before moving day.`
        : `Packers and movers charges in ${c.name} depend on the size of the move and the distance. PackersHub gives a free survey first and then a written quote with every charge listed, GST extra, so you know the amount before you pay any advance.`;
    case 'cheap':
      return `The lowest-cost way to move in ${c.name} is usually the Basic plan: ${from}, GST extra. Ask for the free survey, compare the written quote line by line, and choose only the packing level your furniture and electronics really need.`;
    case 'areas':
      return `PackersHub covers ${c.areaCount} areas in ${c.name}, and each area has its own page with local rates and moving tips. If your street is not listed, call or WhatsApp ${PH} and we will confirm coverage before the free survey.`;
    case 'special':
      return `House shifting in ${c.name} depends on lane width, floor and lift access, and the season. The free PackersHub survey checks each of these before the written quote, so the truck size and the crew match your home and nothing is guessed on moving day.`;
    case 'household':
      return `Household shifting in ${c.name} starts with a free survey of your flat or house. Packing, loading, transport and unloading follow the plan you choose, and ${from}, GST extra. The written quote after the survey is the final figure.`;
    case 'why':
      return `${c.name} families choose PackersHub for a free survey, a written quote before any advance, and published starting prices: ${from}, GST extra. To book the survey, call or WhatsApp ${PH}, or fill in the quote form on this page.`;
    case 'checklist':
    case 'tips':
      return `Before moving day in ${c.name}, confirm truck access and lift timing with your society, keep documents, medicines and valuables with you, and empty and unplug appliances. Tell PackersHub your date early so the crew and truck size are fixed in the written quote.`;
    case 'door':
      return `Yes. PackersHub handles door to door relocation from ${c.name}: packing at your home, loading, transport and unloading at the new address. A free survey comes first, and the written quote lists every charge, GST extra, before you pay an advance.`;
    case 'routes':
      return c.routeCount
        ? `PackersHub publishes ${c.routeCount} intercity route pages that start or end in ${c.name}, such as ${list(c.routeNames.slice(0, 3))}. Each page lists the distance, the delivery time and starting prices for a 1 BHK move, with GST extra.`
        : `Intercity moves from ${c.name} are priced on the actual route after a free survey. The moving cost estimator on this site gives an instant price range between any two of our ${c.cityCount ?? 100} cities, with GST extra, before you call.`;
    case 'packing':
      return `PackersHub packs household goods in ${c.name} with bubble wrap, corrugated sheets and stretch film, and seals containers before loading. Fully Packing adds individual bubble wrap and labelling, and Premium adds custom crating and unpacking, as set out in the price table on this page.`;
    case 'process':
      return `A move with PackersHub in ${c.name} has four steps: call or WhatsApp ${PH}, a free survey, a written quote with GST extra, then packing, loading, transport and unloading as per your plan. The written quote follows the survey and is the final figure.`;
    case 'cover':
      return `Cover depends on the policy for your move in ${c.name}. Ask PackersHub to confirm in writing what is insured, up to what value and what is excluded, and read it before you pay any advance. GST is charged extra on the quote.`;
    case 'services':
    case 'handles':
      return `PackersHub moves household goods, office furniture and equipment, bikes and cars in ${c.name}, and can store a house-move load by the month. A free survey lists what is moving, and the written quote prices it, with GST extra.`;
    default:
      return null;
  }
}

// ---------- route pages ----------
const ROUTE_KINDS = [
  ['glance', /how far is .+ from .+, and how long/i],
  ['cost', /how much does shifting from .+ cost/i],
  ['truck', /which truck do i need/i],
  ['leaving', /about leaving/i],
  ['arriving', /about arriving in/i],
  ['corridor', /corridor shape my move/i],
  ['runs', /how does a move from .+ run/i],
  ['vehicles', /car and bike transport/i],
  ['best', /best time to move/i],
  ['cover', /insurance, paperwork and payment/i],
];
export const routeKind = (heading) => ROUTE_KINDS.find(([, re]) => re.test(strip(heading)))?.[0] ?? null;

/** r = { from, to, distanceKm, transitTime, highwayCorridor, truck: {bhk1,bhk2,bhk3}, basic, full, premium, car, bike } (names are strings, prices already formatted) */
export function routeAnswer(kind, r) {
  switch (kind) {
    case 'glance':
      return `${r.from} to ${r.to} is about ${r.distanceKm} km by road, and a move is usually delivered ${when(r.transitTime)}. A 1 BHK on the Basic plan starts at ${r.basic}, GST extra, and the free survey fixes the written quote for your load.`;
    case 'cost':
      return `A 1 BHK move from ${r.from} to ${r.to} starts at ${r.basic} on the Basic plan, ${r.full} with Fully Packing and ${r.premium} with Premium, GST extra. Larger homes cost more, and the written quote follows a free survey of your actual load.`;
    case 'truck':
      return r.truck?.bhk1
        ? `For ${r.from} to ${r.to}, a 1 BHK usually moves in a ${r.truck.bhk1}, a 2 BHK in a ${r.truck.bhk2} and a 3 BHK in a ${r.truck.bhk3}. The free survey confirms the vehicle from your real load before the written quote.`
        : `The truck for ${r.from} to ${r.to} depends on the size of your load. The free survey confirms the vehicle size and the crew before the written quote, so you are not charged for a bigger truck than you need.`;
    case 'leaving':
      return `Before the truck leaves ${r.from}, confirm lift timing, parking and lane access at the pickup address. The PackersHub survey records stairs, floors and access so the crew arrives with the right vehicle, and the written quote states every charge, GST extra.`;
    case 'arriving':
      return `Before the truck reaches ${r.to}, check lift timing, parking and any society rules at the new address, and keep the keys and a contact person ready. Tell PackersHub the delivery address at booking so the unloading plan is part of your written quote.`;
    case 'corridor':
      return `The ${r.from} to ${r.to} run covers about ${r.distanceKm} km along ${r.highwayCorridor}, so most moves are delivered ${when(r.transitTime)}. Heavier loads can take longer than the usual time, and the written quote states the delivery window in advance.`;
    case 'runs':
      return `A move from ${r.from} to ${r.to} has four steps: a free survey, a written quote with GST extra, packing and loading at ${r.from}, then transport and unloading at ${r.to}. The usual delivery time is ${r.transitTime.replace(/(\d)\s*-\s*(\d)/, '$1 to $2')}.`;
    case 'vehicles':
      return `From ${r.from} to ${r.to}, car transport starts near ${r.car} and bike transport near ${r.bike}, GST extra. Either can travel alone or with your household load, and the written quote follows a short call or survey about the vehicle.`;
    case 'best':
      return `Book a few days ahead and tell PackersHub your date early when moving from ${r.from} to ${r.to}. Dates outside month-end, festival weeks and heavy rain are usually easier to schedule, and the free survey confirms the truck and crew for your day.`;
    case 'cover':
      return `Cover depends on the policy for your move from ${r.from} to ${r.to}. Ask PackersHub to confirm in writing what is insured, up to what value and what is excluded, and read it before you pay. The quote shows GST extra.`;
    default:
      return null;
  }
}


// ---------- area and near-town pages ----------
/** a = { place, name (area or town on its own, optional), city, stateName, basic, full, premium, pin, others } (prices already formatted; basic may be empty) */
export function localAnswer(kind, a) {
  const start = a.basic ? ` A 1 BHK move up to 30 km starts at ${a.basic} on the Basic plan.` : ' The free survey fixes the final amount before you pay any advance.';
  switch (kind) {
    case 'about':
      return `PackersHub moves households, offices, bikes and cars from ${a.place}. Call or WhatsApp ${PH} for a free survey, and the written quote follows it, GST extra.${start}`;
    case 'facts':
      return a.pin
        ? `${a.name ?? a.place} falls under PIN code ${a.pin} in ${a.city}, ${a.stateName}. Use this pincode in your pickup address when you book, so the free survey and the written quote are prepared for the right address and access.`
        : `${a.name ?? a.place} is in ${a.city}, ${a.stateName}. PackersHub checks lane width, parking and lift access at your exact address during the free survey, so the written quote and the truck size match the real conditions at pickup.`;
    case 'price':
      return a.basic
        ? `A 1 BHK move up to 30 km from ${a.place} starts at ${a.basic} on the Basic plan, ${a.full} with Fully Packing and ${a.premium} with Premium, GST extra. The free survey confirms the final written quote for your actual load.`
        : `Moving rates from ${a.place} depend on the size of the move and the distance. PackersHub gives a free survey first and then a written quote that lists every charge, GST extra, before you pay any advance.`;
    case 'plan':
      return `A move from ${a.place} follows four steps: call or WhatsApp ${PH}, a free survey of your goods and access, a written quote with GST extra, then packing, loading, transport and unloading as per your plan. The written quote is the final figure.`;
    case 'more':
      return `PackersHub also serves ${a.others} other towns near ${a.city}, and each has its own page with local rates and tips. Pick yours from the list, or call or WhatsApp ${PH} and we will confirm coverage before the free survey.`;
    default:
      return null;
  }
}

// ---------- service pages ----------
/** s = { shortName (lower case), steps: number } */
export function serviceAnswer(kind, s) {
  switch (kind) {
    case 'includes':
      return `PackersHub confirms in writing what ${s.shortName} includes for your move. A free survey and a written quote come first, GST is charged extra, and the quote lists the packing, loading, transport and unloading that apply before you pay any advance.`;
    case 'works':
      return `${s.name} works in ${s.steps} steps, from your first call to delivery. A free survey comes first and a written quote follows it, GST extra, so every charge is written down before you pay any advance. The steps are listed below.`;
    case 'inputs':
      return `To price ${s.shortName} quickly, tell PackersHub the pickup and drop addresses, the move date, the size of the load and any stairs, lifts or narrow access. Call or WhatsApp ${PH}, and the free survey turns these details into a written quote.`;
    case 'where':
      return `PackersHub covers 100 cities across Andhra Pradesh, Telangana, Tamil Nadu, Karnataka and Kerala, and each city page lists starting prices. Ask PackersHub to confirm in writing that ${s.shortName} is available for your route before you pay any advance.`;
    default:
      return null;
  }
}

// ---------- generic injector ----------
/**
 * Puts <p class="da"> right after each <h2> whose kind is known, unless the paragraph that already follows the h2 is itself a
 * 35 to 55 word answer. `answerOf(kind)` returns the text. Works on the compiled HTML of a Markdown page.
 */
export function addDirectAnswers(html, kindOf, answerOf) {
  return String(html)
    .split(/(?=<h2[\s>])/)
    .map((part) => {
      const m = /^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(part);
      if (!m) return part;
      const kind = kindOf(m[1]);
      const text = kind ? answerOf(kind) : null;
      if (!text) return part;
      const rest = part.slice(m[0].length);
      const first = /^\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(rest);
      if (first && wordCount(first[1]) >= MIN_WORDS && wordCount(first[1]) <= MAX_WORDS && !/^<strong>Quick answer/i.test(first[1].trim())) return part;
      return `${m[0]}<p class="da"><strong>Short answer:</strong> ${text}</p>${rest}`;
    })
    .join('');
}
