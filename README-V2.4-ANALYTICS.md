# Fallou's Website V2.4 – optional GA4 analytics

GA4 Measurement ID: G-1K0R2TDGXR. This is a public identifier, not an API key.

## Before deployment (required)
In Google Analytics, open Admin > Data collection and modification > Data streams > Fallou's Website. Turn **Enhanced measurement** OFF. If the Google tag separately has automatic event detection options enabled, turn those off as well. Our code records explicit events, not raw link URLs or customer-entered form data. In particular, automatic outbound click or form tracking must stay disabled because a personalized sms: link can contain a customer's private message.

Do not install the GTM-WXFGZNBP container or another GA tag on the site in parallel. This update uses the direct GA4 destination.

## Website build
Run production mode (clear FALLOUS_PREVIEW) and test:
    node build-site.mjs
    node --test tests/seo.test.mjs tests/gallery-v22.test.mjs tests/text-portal.test.mjs tests/analytics.test.mjs

The generated pages include an optional analytics preference; opting out leaves call/text/gallery/quote functionality unchanged. The GA script is not loaded until explicitly allowed by the visitor. Preview deployments, localhost and the private admin pages do not transmit to the live analytics property.

## After production deployment
Visit the website in a fresh browser, choose Allow analytics, and use GA4 Realtime or DebugView/Tag Assistant to check actual event arrival. Ensure the tag ID matches. Verify an opt-out does not initiate an analytics request (a network inspector can confirm). Repeat an SMS inquiry on a physical phone to confirm the salon can receive it.

Events: page_view, call_click, sms_click, directions_click, quote_start, gallery_inquiry, quote_preview_click, sms_copy_click. A click is not a sent text, received call, confirmed appointment or sale. Mark the most useful click-intent events as key events only after confirming they arrive. Don't claim revenue conversion until entries are matched separately to actual salon appointments.

The event payload uses fixed event names, prepared page metadata, and known hairstyle slugs. It does not include form fields, customer name/number, SMS content, or full link destinations. Ads personalization/signals are disabled. The privacy page describes optional analytics.
