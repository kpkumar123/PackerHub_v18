# Component audit (14 Dec 2026)

| Component | Used by | Verdict |
|---|---|---|
| `Estimator.astro` (26 KB) | `/moving-cost-estimator/`, `/ai-video-survey/` | Keep. Full tool: city, floors, item scanner, video survey. Wired to `src/data/estimator-config.js` and `src/lib/estimator.js`. |
| `PriceEstimator.astro` (6 KB) | home page (`index.astro`) | Keep. Lightweight range widget, built at build time from `rate-facts.json` with the same `priceFor()` from `src/lib/estimator.js`. Not a duplicate. |
| `HeroQuoteForm.astro` | `Hero.astro` (every page with a hero) | Keep. 4-field short form. |
| `QuoteForm.astro` | 15 pages and components (contact, service, route, city, area, near-town, blog, trust, home...) | Keep. Long form with PIN codes and floors. |

Nothing is unused, so nothing was deleted.

Shared logic now: `src/lib/phone.js` (`cleanPhone`, `isMobile`, `LEAD_ENDPOINT`) is used by both forms, tested by `npm run test:phone`.
Business phone, WhatsApp and address stay in one place, `src/config/site.js`.
