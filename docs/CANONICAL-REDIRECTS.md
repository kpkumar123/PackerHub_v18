# Canonical URLs: where each redirect really happens

Goal: every page is reachable at one address only, `https://www.packershub.in/.../` (https, `www`, trailing slash).

| Variant | Who redirects it | Status |
|---|---|---|
| `/andhra-pradesh/nellore` (no trailing slash) | Workers Static Assets (default `html_handling` is `auto-trailing-slash`) and `trailingSlash: 'always'` in `astro.config.mjs`; every canonical tag and sitemap URL ends in `/` | Already in place, nothing to add |
| `http://...` | Cloudflare: SSL/TLS > Edge Certificates > **Always Use HTTPS** | Set once in the dashboard |
| `https://packershub.in/...` (no www) | Cloudflare: Rules > Redirect Rules (steps below) | Set once in the dashboard |
| Any other request that reaches the Worker | `src/server/lib/canonical.js`, called first in `src/worker.ts` | In code (v17.60) |

## Why the Worker is not the main place

`wrangler.jsonc` sets `run_worker_first: ["/api/*"]`. Pages, sitemaps and images are served from the CDN and never wake the Worker, so code in `src/worker.ts` cannot redirect them. The Worker rule skips `/api/*` (forms, payments, tracking, webhooks), `localhost`, `127.0.0.1` and any path with a file extension. Making the Worker run for every page would turn every page view into a billed Worker request, so it was left as it is.

## Dashboard rule for the apex domain

Cloudflare > packershub.in > Rules > Redirect Rules > Create rule:

- When: Hostname equals `packershub.in`
- Then: Dynamic redirect, expression `concat("https://www.packershub.in", http.request.uri.path)`, keep the query string, status 301

(The apex DNS record must be proxied, orange cloud, for the rule to run.)

Check afterwards with `curl -sI http://packershub.in/andhra-pradesh/nellore` : expect `301` to `https://www.packershub.in/andhra-pradesh/nellore/` (one or two hops are fine).
