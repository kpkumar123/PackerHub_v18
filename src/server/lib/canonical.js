// Canonical URL rule for requests that reach the Worker: https, the www host, and a trailing slash on page paths.
// Plain JavaScript with no imports, so scripts/test-canonical.mjs can run it in Node and src/worker.ts can call it first.
//
// Skipped on purpose (returns null):
//   - localhost / 127.0.0.1 (wrangler dev, astro dev)
//   - /api and /api/*  (the Worker's own endpoints: forms, payments, tracking, webhooks must never be redirected)
//   - any path that ends in a file extension (.xml .json .js .css .webp .png .svg .ico .txt ...)
//   - /.well-known/* (domain and certificate checks have no file extension)
//   - any method other than GET and HEAD (a 301 turns a POST into a GET and drops the body: forms, webhooks, payments)
// Query strings are kept as they are.
//
// NOTE: wrangler.jsonc sets run_worker_first to ["/api/*"], so page requests are served from the CDN and never reach this code.
// The page-level trailing-slash redirect is done by Workers Static Assets itself; the http -> https and apex -> www redirects
// belong in Cloudflare (see docs/CANONICAL-REDIRECTS.md). This function covers any other request the Worker does receive.

export const CANONICAL_HOST = 'www.packershub.in';
const FILE_EXTENSION = /\.[a-zA-Z0-9]{2,5}$/;

/** The canonical URL (string) to 301 to, or null when the request must be left alone or is already canonical.
 *  `method` is the HTTP method; when it is given and is not GET or HEAD the request is never redirected. */
export function canonicalRedirect(requestUrl, method = 'GET') {
  const m = String(method || 'GET').toUpperCase();
  if (m !== 'GET' && m !== 'HEAD') return null;
  let url;
  try {
    url = new URL(requestUrl);
  } catch {
    return null;
  }
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') return null;
  const path = url.pathname;
  if (path === '/api' || path.startsWith('/api/')) return null;
  if (path.startsWith('/.well-known/')) return null;
  if (FILE_EXTENSION.test(path)) return null;

  const target = new URL(url.href);
  target.protocol = 'https:';
  target.hostname = CANONICAL_HOST;
  target.port = '';
  if (path !== '/' && !path.endsWith('/')) target.pathname = `${path}/`;
  return target.href === url.href ? null : target.href;
}
