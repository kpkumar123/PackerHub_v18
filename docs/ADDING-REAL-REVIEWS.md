# Adding real customer reviews (area and city pages)

`src/data/local-reviews.json` is `{}` on purpose. `LocalReviews.astro` shows nothing until real reviews are added, and `src/lib/schema.js` emits `Review` and `AggregateRating` only from `src/data/reviews.js` when it holds 5 or more real reviews. Reviews written by the site owner are not eligible for Google rich results and can count as misleading markup, so none are generated.

## Shape (key = city slug, or `city--area`)

```json
{
  "nellore": [
    { "name": "Customer name", "area": "Stonehousepeta", "rating": 5, "date": "2026-11-20", "source": "Google", "text": "At least 40 characters, the customer's own words." }
  ]
}
```

Rules enforced by `src/lib/local.js`: `name`, an integer `rating` of 1 to 5, a `date` and a `text` of 40 or more characters. The area key is shown first, then the city key, up to 3 in all.

## Where real reviews come from

Google Business Profile reviews (copy with the reviewer's permission or link to them), WhatsApp feedback with written consent, or a post-move form. Keep the original so a review can be shown to anyone who asks.

## Rich-result stars

Add the same reviews to `src/data/reviews.js` (5 or more). `schema.js` then adds `aggregateRating` and `review` to the business node by itself.

## Import from a CSV (v17.64)

Fill `docs/reviews-template.csv` (one real review per row: name, city, area, rating, date, source, text), then:

```
npm run import:reviews -- docs/reviews-template.csv --dry-run   # checks every row, writes nothing
npm run import:reviews -- docs/reviews-template.csv             # writes local-reviews.json and reviews.js
```

The script rejects unknown cities or areas, ratings outside 1-5, future dates, texts under 40 characters and rows with no source. It does not write anything if a single row fails.
