# V2.5 - Local visibility and customer conversion

- Prices and policies transcribed from the salon-provided `price list.docx` (December 23, 2026): 38 entries. Starting, fixed-listed and per-braid prices retain their qualifiers; price factors and hair, color, children and payment policies are displayed. No appointment-duration estimates were invented. Fulani/custom prices are not inferred from unrelated styles.
- Price anchors and matching service links help people browse, decide and request a text quote. All quote and gallery functions are unchanged.
- Each public page has an exact Google Maps directions link for Place ID `ChIJtyzWzy7JJIgRGAJhzdibLGo`. Schema includes coordinates and the same exact place as `hasMap`. The mobile action bar is Call / Text salon / Directions, with the existing header quote button retained.
- The existing opt-in GA controller recognizes `gbp_profile` as an approved campaign label without broadening the set of collected private information. After production is published, optionally update the Google Business Profile website link to `https://fallousafricanhairbraiding.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp_profile`. This is separate from the Google Business Profile post campaign.
- Google Maps' incorrect restaurant association is a listing issue, not fixed by this website build. Keep the verified address and pin unchanged. Request removal through Google Business Profile support, with storefront evidence if requested.
- No ad spending, automatic bookings, or invented ratings. No extra pages or keyword-only city pages. Regular hours preserved pending explicit confirmation of holiday dates.

## Build and test

`node build-site.mjs`

`node --test tests/*.test.mjs`

Preview mode still sets noindex and does not load analytics.
