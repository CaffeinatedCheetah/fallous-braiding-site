# V2.9 — focused appointment checkout

The production reservation backend is unchanged. The new /book/ route is the single-purpose appointment checkout; /request-quote/ remains the separate SMS quote tool, and its legacy #book-appointment anchor links to /book/.

- Small branded header, one column, required hairstyle/date first, available times next, contact details and confirmation last.
- 30 possible arrival times, 9:15 AM to 6:55 PM Eastern; the live API determines availability.
- No unrelated page footer, floating navigation, quote form, promotions or duplicate calls to action.
- Clear location, contact fallback, privacy and payment expectations. A confirmation displays only after a valid server receipt; no claim of payment, pricing, or service completion.
- Booking funnel events: booking_availability_loaded, booking_time_selected, booking_confirmed; no personal information, appointment dates, times or references passed to analytics. Opt-in remains required; a directly arriving visitor can book without answering an analytics prompt.

Research-informed design, not measured conversion uplift: Baymard Institute checkout form complexity and NN/g progressive disclosure, recognition over recall, and status visibility. Evaluate the funnel on consenting visitors after launch and compare booking volume with the admin system.

Deploy from a clean production branch; Netlify must retain the existing production FALLOUS_BOOKING_API_BASE and FALLOUS_TURNSTILE_SITE_KEY environment variables. Deploy previews never enable real booking. Production Worker BOOKING_ENABLED is enabled in Cloudflare; retain that value on subsequent Worker deployments. Do not publish unverified test bookings.

Build with node build-site.mjs and validate node --test tests/*.test.mjs. Check production after deployment: service links, style/date selection, availability, Turnstile, a labeled test reservation and its cancellation in Business Manager. To roll back use the previous Netlify deployment; the public API and production database do not need to change.