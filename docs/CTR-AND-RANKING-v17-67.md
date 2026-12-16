# v17.67: CTR and ranking changes (from the Search Console export of 2026-12-15)

## What the data said (13 Sep to 12 Dec 2026)
- 35,922 impressions, 355 clicks, CTR 0.99%, average position 15.0. At position 15 a CTR near 1% is normal: CTR follows position first.
- 55% of impressions sit at positions 11 to 20; queries at positions 4 to 10 got 0.86% CTR (the snippet is weak there).
- 329 of 340 blog `seoTitle`s were the full title cut at the colon, so the hook was lost (for example "Packers and Movers in Anantapur").
- Area and near-town pages had almost no impressions (162 and 28 URLs), and most of those were on the non-www host.
- 423 non-www / http URLs (2,383 impressions) were indexed beside the www pages.

## What this version changes in the code
1. `src/lib/seo.js`: city title is now "Packers and Movers in {City} – 1 BHK from ₹{price} | PackersHub" (Nellore keeps "Price List"). New `cityDescription()` with four wordings chosen per city, each with that city's 1 BHK / 2 BHK / 3 BHK / 100 km rates; `stateMeta()` leads with city count and the lowest 1 BHK rate.
2. `src/copy/cities/*.md` (99 files, not Nellore) and `src/copy/states/*.md`: `description:` regenerated from the same functions (unique, 133 to 158 characters).
3. `src/copy/blog/*.md` (340 posts): `seoTitle` rewritten. Pricing guides and city guides carry "1 BHK from ₹X"; other posts keep their full headline or its first clause. All 60 characters or fewer, all unique, no cut mid-phrase. The visible H1 is unchanged.
4. `src/pages/blog/[slug].astro` + `global.css`: a link box under every post title: "Moving in {City}? See the {City} price list – 1 BHK from ₹X or get a free quote."
5. `src/components/SEOHead.astro`: a small script that sends a visitor on the bare domain or on http to https://www (safety net only).

Checks run: check-data, test-logic, test-local (140,287 checks), test-redirects, test-canonical, test-worker, test-ai, test-followup, test-phone, test-sw, test-images, test-pay, check-city-keywords, check-local-keywords. All pass. `astro build` was not run in the sandbox (no packages, no network): run `npm run build` once before deploying.

## What code cannot do: do these yourself
1. **Cloudflare redirect rule** (docs/CANONICAL-REDIRECTS.md): apex to www, 301. Test with `curl -sI https://packershub.in/andhra-pradesh/nellore/`.
2. **Google Business Profile** for the Nellore HQ: photos, services, hours, and real Google reviews. Use real addresses only.
3. **Real reviews:** fill `src/data/reviews.js` or `docs/reviews-template.csv` (`npm run import:reviews`). Nothing is invented. Note that Google no longer shows star snippets for a business's own reviews, so Google reviews matter more.
4. **Backlinks and listings:** Justdial, Sulekha, IndiaMART, local business associations, news or guest posts to the state pages and the big city pages. Authority is the real limit on a young domain.
5. **Search Console:** submit only `https://www.packershub.in/sitemap.xml`; open Pages report and note how many area and near-town URLs are "Crawled, currently not indexed". If more than half after 4 weeks, use the waves in docs/ROLLOUT-PLAN.md.
6. **Decisions for you:** Alappuzha and Alleppey are two city pages 2 km apart (check-data warns). Hindupur, Munnar, Ranipet, Guruvayur, Perinthalmanna, Varkala, Changanassery, Medak and Vikarabad now redirect to near-town pages; Hindupur had 337 impressions at position 9.9.

## Honest targets (estimates, not promises)
- Weeks 0 to 4: CTR from about 1% to 1.8 to 2.5% (titles, descriptions, duplicate host).
- Months 2 to 4: 3 to 4% as city pages at positions 11 to 20 move into the top 5.
- 5 to 10%: only for queries where the page is in the top 3 (Nellore, price queries, brand, a good local pack).
- Small cities rank in weeks, district headquarters in 4 to 8 months, Hyderabad / Chennai / Bengaluru / Kochi / Coimbatore / Madurai in 12 to 20 months.
