// Trust and verification facts. Nothing here is invented: every badge on the site is built from what you fill in below,
// and a badge that has no data simply does not appear. Fill a field only with something a customer can check themselves.
//
//  gstin           15-character GST number, e.g. '37ABCDE1234F1Z5'. Shown with a link to the GST portal's public search.
//  gstVerified     set true only after you have looked the number up on the GST portal. Until then the badge says
//                  "GST registered", not "GST verified".
//  iba.status      'approved' once the Indian Banks' Association approval is in hand, 'applied' while it is pending, '' to hide.
//  iba.memberNo    the approval / membership number printed on the certificate (required for the badge to show).
//  iba.validTill   YYYY-MM-DD, so an expired approval is never shown as current.
//  iba.verifyUrl   a public page where a customer can confirm the approval (optional).
//  google          your Google Business Profile rating, shown in the trust bar under the hero ONLY when rating and reviewCount are both filled.
//                  rating e.g. '4.9', reviewCount e.g. 120 (the real number of Google reviews), url = the link that opens your reviews.
//  movesCompleted  e.g. 1200. Shown next to the Google rating as "1,200+ moves". Fill only with a number you can prove from your own booking records.
//  promises        short promises you have confirmed you will honour in writing, e.g. ['On-time delivery']. They appear in the trust bar,
//                  in this order, ahead of the standard items. Leave empty until you have checked each one against docs/POLICY-FACTS-TO-CONFIRM.md.
export const trust = {
  google: { rating: '', reviewCount: '', url: '' },
  movesCompleted: '',
  promises: [],
  legalName: '',
  gstin: '',
  gstVerified: false,
  gstVerifiedOn: '',
  iba: { status: '', memberNo: '', validTill: '', verifyUrl: '' },
  udyam: '',
  established: '',

  // What PackersHub checks before it lists a mover as "verified". Edit the list so it matches what you really do;
  // it is shown word for word on /trust/ and in llms-full.txt.
  checks: [
    'Business address and phone number confirmed',
    'GST registration looked up on the public GST portal',
    'IBA approval number and validity date checked (where the mover has one)',
    'Written quote practice confirmed',
    'Customer feedback reviewed; a mover with repeated complaints is removed',
  ],
};
