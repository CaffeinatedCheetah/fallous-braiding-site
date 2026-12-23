# Fallou's Website V2.3 — direct text inquiries

This is a local development upgrade to V2.2. It keeps all 16 public pages, 16 photos, 4 videos, gallery filters and SEO markup. No Cloudflare Worker, D1 table, Git branch, DNS record, live website or Google Business Profile was changed.

## New customer flow

- Every page has direct call/text links in the footer and mobile action bar.
- "Text for a quote" and gallery "Request this look" links open the message portal.
- The portal has a direct SMS button without a required form. It carries any preselected service and gallery reference into the starting message, including the mobile Text salon button on that page.
- Customers may optionally add size, length, color, hair, date, time and notes and preview a more detailed text. No account is required.
- The message opens in the device's messaging application, when supported. The customer reviews and sends it themselves; they may attach photos there. Copy text and the displayed phone number are fallbacks for desktop devices or unsupported SMS links.
- No online submission, automatic confirmation, customer record creation, or synchronization of SMS conversations into Business Manager. Staff can record confirmed appointments in the private dashboard.

**Before any production deployment:** Verify that the existing public phone number (248) 336-1670 accepts inbound SMS and that staff receive/reply to SMS. The website uses this number because it was in V2.2; this upgrade does not verify the phone line's SMS service. If the business texts from another number, update the SMS recipient separately from the call number before publishing. Native messaging behavior varies by device/browser. Test on actual iPhone and Android and obtain a real reply. Do not use customer information for testing.

## Windows CMD local installation

Download the ZIP to Downloads. Keep the V2.2 directory intact. Run each command separately:

```cmd
mkdir "%USERPROFILE%\fallous-website-v23"
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%USERPROFILE%\Downloads\Fallous-Website-V2.3.zip' -DestinationPath '%USERPROFILE%\fallous-website-v23' -Force"
cd /d "%USERPROFILE%\fallous-website-v23"
set FALLOUS_PREVIEW=
node build-site.mjs
node --test tests\seo.test.mjs tests\gallery-v22.test.mjs tests\text-portal.test.mjs
set FALLOUS_PREVIEW=1
node build-site.mjs
python -m http.server 8768 --bind 127.0.0.1
```

Open http://localhost:8768/request-quote/ and http://localhost:8768/gallery/. To test a preselected look, click Request this look on a gallery photo or video. The starter SMS should name the look. The local static preview initially contains noindex markup; the production build is generated locally only during tests and reset to preview before serving. Never expose this local HTTP server externally. Press Ctrl+C to stop it.

## Validation

- 12 automated Node tests passed (eight existing SEO/gallery tests, four new message portal tests).
- In-app browser responsive preview at 390 CSS-pixel viewport: the direct text action is above the message preview, call/text/quote bar is visible, and no horizontal overflow was observed. The selected gallery reference appeared in both the direct and mobile text URI.
- No actual SMS was sent, no booking was created and no carrier delivery was tested.
- Existing gallery assets and SEO content remain, including image sitemap and preview noindex settings.

## Development branch and rollback

This ZIP is a standalone local preview / overlay, not a complete Git repository. Do not merge or publish main. Before applying to fallous-v2-development, check its status, back up any uncommitted changes, review the code and verify the hosting production branch settings. Follow README-V2.2.md for additional media, consent and SEO review checks; the local installation filenames and port in this README supersede V2.2. Retain any existing Google verification files in the development checkout. Only deploy a publicly accessible preview after approval and verified access protections, and never mistake preview noindex for authentication.

Rollback is simply to continue using the unchanged V2.2 directory. If the upgrade has been applied to a Git checkout, restore from the reviewed pre-upgrade backup or prior commit without deleting uncommitted changes. No database migration or rollback is needed.

## Next SEO phase

Review and approve the development site, confirm phone/SMS functionality and public prices, then plan the authorized production release. After that, verify indexing, submit the production sitemap and improve the Google Business Profile. The local preview does not generate public traffic or affect rankings.
