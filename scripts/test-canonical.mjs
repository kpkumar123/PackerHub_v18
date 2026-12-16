// Checks the canonical redirect rule of src/server/lib/canonical.js in plain Node: no build, no network.
import { canonicalRedirect as c } from '../src/server/lib/canonical.js';

let failed = 0;
const eq = (got, want, label) => {
  if (got !== want) { failed++; console.error(`FAIL ${label}\n  got:  ${got}\n  want: ${want}`); }
};

// Redirected
eq(c('http://www.packershub.in/andhra-pradesh/nellore/'), 'https://www.packershub.in/andhra-pradesh/nellore/', 'http -> https');
eq(c('https://packershub.in/andhra-pradesh/nellore/'), 'https://www.packershub.in/andhra-pradesh/nellore/', 'apex -> www');
eq(c('https://www.packershub.in/andhra-pradesh/nellore'), 'https://www.packershub.in/andhra-pradesh/nellore/', 'adds trailing slash');
eq(c('http://packershub.in/blog?page=2'), 'https://www.packershub.in/blog/?page=2', 'all three at once, query kept');
eq(c('https://packershub.in/'), 'https://www.packershub.in/', 'apex home');
eq(c('https://packershub.workers.dev/contact'), 'https://www.packershub.in/contact/', 'workers.dev page path');

// Left alone
eq(c('https://www.packershub.in/andhra-pradesh/nellore/'), null, 'already canonical');
eq(c('https://www.packershub.in/'), null, 'canonical home');
eq(c('http://localhost:4321/andhra-pradesh/nellore'), null, 'localhost');
eq(c('http://127.0.0.1:8787/contact'), null, '127.0.0.1');
eq(c('http://packershub.in/api/lead'), null, 'api path');
eq(c('http://packershub.in/api'), null, 'bare /api');
eq(c('https://packershub.in/sitemap.xml'), null, '.xml file');
eq(c('https://packershub.in/uploads/x.webp'), null, '.webp file');
eq(c('https://packershub.in/llms.txt'), null, '.txt file');
eq(c('not a url'), null, 'invalid input');
eq(c('http://packershub.in/contact', 'POST'), null, 'POST is never redirected');
eq(c('https://packershub.in/andhra-pradesh/nellore', 'PUT'), null, 'PUT is never redirected');
eq(c('http://packershub.in/webhook', 'POST'), null, 'webhook-style POST');
eq(c('https://packershub.in/.well-known/acme-challenge/abc123'), null, '.well-known path');
eq(c('https://packershub.in/contact', 'HEAD'), 'https://www.packershub.in/contact/', 'HEAD is redirected like GET');
eq(c('https://packershub.in/contact', 'get'), 'https://www.packershub.in/contact/', 'lower-case method');

if (failed) { console.error(`\n${failed} canonical test(s) failed`); process.exit(1); }
console.log('canonical redirect: all checks passed');
