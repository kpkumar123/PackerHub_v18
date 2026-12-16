import assert from 'node:assert/strict';
import { cleanPhone, isMobile, LEAD_ENDPOINT } from '../src/lib/phone.js';
const ok = ['9876543210','+91 98765 43210','91-9876543210','09876543210','7731074075','+917731074075'];
const bad = ['', '12345', '5876543210', '98765432', 'abcdefghij', null, undefined];
for (const n of ok) assert.ok(isMobile(n), 'should accept ' + n);
for (const n of bad) assert.ok(!isMobile(n), 'should reject ' + n);
assert.equal(cleanPhone('+91 77310 74075'), '7731074075');
assert.equal(LEAD_ENDPOINT, '/api/lead');
console.log('phone tests passed:', ok.length + bad.length, 'cases');
