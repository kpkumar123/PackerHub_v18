// Add only real, verifiable customer reviews:
// { name: 'Customer name', city: 'Nellore', route: 'Nellore to Hyderabad', rating: 5, date: '2026-10-02', text: '...' }
// route is optional: it shows as a small tag on the review. Easiest way to add many: fill docs/reviews-template.csv and run npm run import:reviews.
// Review schema and AggregateRating are emitted only when there are 5 or more reviews.
export const reviews = [];
