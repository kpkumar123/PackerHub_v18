# Keyword cannibalization clean-up (v17.69)

Source: Search Console export "Performance on Search", last 3 months to 2026-12-15 (361 clicks, 38,032 impressions).

## What the export can and cannot show
The export has Queries and Pages as separate sheets (no query + page pairs), and Queries holds only the top 1,000 queries (15,860 of the 38,032 impressions). Conflicts were therefore found from page overlap (same city, same intent) and URL variants, not from per-query data. For the exact per-query view, export Query + Page from Looker Studio or the Search Console API (steps at the end).

## What the numbers showed
* 300 of the 893 URLs in the export are old URLs that now 301 to a new page (about 16,800 impressions). Most "two pages for one query" cases in the export were an old URL and its new URL, which resolve themselves once Google recrawls.
* Non-www `packershub.in` URLs: 421 rows, 2,368 impressions, 14 clicks; about 48 pages appear on both hosts. The JavaScript safety net in SEOHead.astro is not a 301 for Google.
* City page vs pricing guide: Bangalore (page 35 vs guide 13.9), Hyderabad (63 vs 12.3), Chennai (40 vs 9.6), Coimbatore (42 vs 10.4), Tirupati (21.8 vs 6.3), Nellore (9.3 vs 5.6). The guide wins the price words, the city page does not win the plain city words. Part of that gap is competition and low domain authority, not only cannibalization.
* Secunderabad: the old Secunderabad guide (757 impressions) went to the Hyderabad city page, although a Secunderabad area page already exists.

## What changed in v17.69
1. City page vs pricing guide
   * Pricing guide: the line under the title now sends the booking intent to the city page with the anchor "packers and movers in <city>" and the 1 BHK price (`src/pages/blog/[slug].astro`, Pricing Guides only).
   * City page: new line under the key takeaways, "<city> moving cost guide", linking to that city's pricing guide (`src/components/PricingGuideLink.astro`). The anchor never repeats the city page's own head phrase.
   * Page titles were not changed: city titles stay "Packers and Movers in <city> - 1 BHK from Rs X", guide titles keep their "charges / cost / rates" wording.
2. Duplicate pricing guides: Alappuzha had two (the second was filed as "Alleppey", the old name). `packers-and-movers-alleppey-commercial-pricing` was removed and 301s to `packers-and-movers-alappuzha-pricing`. No other place has two pricing guides in this build; the pairs seen in Search Console (Visakhapatnam, Nellore, Kochi ...) were old and new URLs of one post.
3. Route guides: 5 posts had lost their origin city in the slug (`to-bangalore-and-chennai-...` was a Hyderabad guide). They are renamed to start with the origin, the old flat and nested URLs 301 to the new slug, and each route guide now links to the route pages for its routes (`hyderabad-to-bengaluru`, `hyderabad-to-chennai` ...). Two old nested redirects that pointed at the wrong city's guide (Kochi, Tirupati) now point at the right one.
4. Secunderabad: the existing area page `/telangana/hyderabad/secunderabad/` (it has its own copy) is now the target for `/telangana/secunderabad/`, `/packers-movers-secunderabad/` and the old Secunderabad guide. The old Secunderabad pricing and checklist URLs still go to the Hyderabad pricing guide and checklist.
5. Redirects: `/blog/5/` and `/blog/33/` (junk URLs Google lists) go to `/blog/`. `npm run test:redirects` now also accepts area pages as targets. Result: 1,033 rules, no chains, no loops.
6. Guard: `npm run check:seo-conflicts` (also part of `npm run build`) fails the build when a place gets a second pricing guide, two city pages share a title, a blog title equals a city title, a route guide slug does not start with its origin, or a post slug lacks its city. It was tested against the Alleppey duplicate and an old `to-...` slug and caught both.

The full list of changed URLs is in `docs/URL-CHANGES-v17-69.csv`.

## You do this (outside the zip)
### Cloudflare: apex to www 301
Rules > Redirect Rules > Create rule:
* If: Hostname equals `packershub.in`
* Then: Dynamic redirect, expression `concat("https://www.packershub.in", http.request.uri.path)`, status 301, preserve query string on.
* Also keep SSL/TLS > Edge Certificates > Always Use HTTPS on.
Test: `curl -I https://packershub.in/andhra-pradesh/nellore/` must show `301` and `location: https://www.packershub.in/andhra-pradesh/nellore/`.

### Search Console
1. Deploy v17.69.
2. Sitemaps: submit `https://www.packershub.in/sitemap.xml` again.
3. Pages > "Page with redirect" and the duplicate/alternate reports: click "Validate fix".
4. URL Inspection > Request indexing for: the Hyderabad, Bengaluru, Chennai, Coimbatore, Tirupati and Nellore city pages and their pricing guides, `/telangana/hyderabad/secunderabad/`, and the 5 renamed route guides.
5. Keep the old-URL redirects for at least 6 months.

### Every 30 days
1. Export Query + Page: in Looker Studio, connect the Search Console "URL impression" source, make a table with Query and Landing Page, filter to the last 3 months, export. Or use the Search Console API.
2. Run the cannibalization prompt on that export. Two pages with impressions for one query and positions within 3 of each other are the ones to fix.
3. Run `npm run check:seo-conflicts` before each deploy.

## Not verified here
`npm install` and `astro build` could not be run in the working environment (no network), so the template changes were checked for syntax only. Run `npm run build` once before deploying.
