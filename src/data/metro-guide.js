// Metro cities that get the "apartment and truck timing" guide (src/components/MetroGuide.astro) on their city page.
// Slugs must exist in src/data/cities.js ("secunderabad" and "bangalore" are not separate city pages: Hyderabad and Bengaluru cover them).
export const METRO_SLUGS = [
  'hyderabad', 'bengaluru', 'chennai', 'kochi', 'coimbatore', 'visakhapatnam', 'vijayawada', 'nellore', 'tirupati', 'mysuru', 'warangal',
];

// Verified local specifics, added by the owner only after checking them (a society rule, a traffic-police order with its date, a service-lift norm).
// Nothing is invented here on purpose: a wrong no-entry hour on a page is worse than no hour. Each list is shown as extra bullets under the
// matching heading and carries a "checked on" date. Shape:
//   hyderabad: { society: ['text'], traffic: ['text'], checked: '2026-12-01' }
export const METRO_FACTS = {};
