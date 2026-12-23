# Fallou’s Website V2.1 — customer acquisition development upgrade

## Scope and guardrails

- Existing GitHub repo: `CaffeinatedCheetah/fallous-braiding-site`; existing branch: `fallous-v2-development`. Do not merge into `main` until the family approves.
- This package overlays the previously downloaded development branch. It contains 16 generated public pages and reusable source, stylesheet, optimized copies of existing gallery photos, an honest text-request builder, tests, and build configuration. Original `images/gallery/`, videos and Google's verification HTML file remain intact on the branch.
- No live site, DNS, Google profile, Cloudflare Worker or D1 database changes. The existing manager remains private. No API keys or new accounts needed for the static site.
- The SMS request must be opened and sent by the customer. It does NOT store a lead, charge money, check availability, or confirm an appointment. The old misleading success alert is removed. A later secure intake endpoint will connect the form to the manager, after testing and anti-abuse controls.
- The old public localStorage/password admin is replaced by a link to the existing Access-protected manager, and the outdated chat function is disabled until real intake is available. Old public Git history may still contain its earlier client-side example password; do not reuse it. The gallery upload controls are not exposed publicly.
- Business contact details follow the Google profile details provided by the owner: 13721 W Nine Mile Rd, Oak Park, (248) 336-1670, Sun–Thu 10:30–5, Fri–Sat 9:30–5. Check holiday hours and social profile URLs before publication. No unsupported reviews, placeholder photos of children, unverified exact hairstyle photo labels, or numeric prices are published. Review photo permission before go-live.

## Windows CMD: apply to development branch only

Download `Fallous-Website-V2.1.zip` first. Run each command individually in CMD. If you already cloned the repository, make sure its working tree is clean and switch to `fallous-v2-development`; do not overwrite uncommitted work. The first-time clone below uses a new folder.

```cmd
cd /d %USERPROFILE%
git clone --branch fallous-v2-development https://github.com/CaffeinatedCheetah/fallous-braiding-site.git fallous-website-v21
cd /d %USERPROFILE%\fallous-website-v21
git branch --show-current
git status --short
```

Confirm the branch is `fallous-v2-development` and status is clean. Then:

```cmd
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%USERPROFILE%\Downloads\Fallous-Website-V2.1.zip' -DestinationPath '%USERPROFILE%\fallous-website-v21' -Force"
node build-site.mjs
node --test tests\seo.test.mjs
python -m http.server 8765
```

Preview `http://localhost:8765/`. Test using your phone on a staging preview later. Use Ctrl+C to stop the local server. Do not publish the local server to the internet.

Review changes with `git status --short` and `git diff --stat`. If approved for the *development branch only*:

```cmd
git add -A
git commit -m "Website V2.1: local SEO and honest quote flow"
git push origin fallous-v2-development
```

This does not merge into main. Hosting may automatically generate a branch preview if configured. Verify the actual host and production branch before pushing; the existing repo uses `netlify.toml`. Preview deployments should be private or noindex. The generator emits noindex if `CONTEXT` is `branch-deploy` or `deploy-preview`, or `VERCEL_ENV=preview`, or `FALLOUS_PREVIEW=1`. Verify response markup on the preview, not just this local simulation. Do not submit preview URLs to Google. For production, the generator must run without preview mode and produce `index, follow`. If hosting is not Netlify, adapt its build and redirect configuration explicitly instead of changing your domain or DNS. Do not publish until approved.

## Family acceptance checklist

- Check business name, address, phone, actual hours, holiday hours, social links, kids/custom styles, photo permissions and all service descriptions.
- Confirm the official starting prices and duration ranges before public display. Current pages explain quoting factors without posting speculative prices.
- Check mobile and desktop navigation, gallery images, styles, directions, call links and request flow. Review a prepared text but don't send test customer details to the salon unless authorized; try using Copy message on desktop. The final booking is confirmed separately.
- Compare the website with the Google profile and correct legacy Wix links, stale address, hours and social links across directories. Only claim relevant profiles; do not create duplicates.
- Later, use approved real client reviews (not fabricated reviews), real photos and relevant local partnerships; ask every eligible customer for an honest review without an incentive or positive-review condition.

## When the staging site is approved and production publication is separately authorized

1. Verify hosting's production branch, current deployment URL and rollback mechanism; save the current commit and deployment ID. Ensure the generated production pages are indexable, root canonical is correct, and the existing Google verification file remains accessible.
2. Check the root, one service page, request-quote, sitemap and robots.txt on the published domain. Resubmit the sitemap in Search Console and inspect the actual published URLs. Do not promise a ranking or request repeated indexing unnecessarily.
3. Update Google Business Profile's website URL (optional campaign tag: `?utm_source=google&utm_medium=organic&utm_campaign=gbp`); use `/request-quote/` as a request link only if appropriate and supported. Keep name/address/phone/hours consistent. Do not change contact details without family confirmation.
4. Weekly: note Search Console impressions, clicks and queries; GBP interactions and calls; salon inquiries and completed appointments from CRM. Baseline observed Dec 23, 2026: 24 web impressions, 0 clicks, one day of report data. Compare 7/28-day windows after more data exists. Maps rankings vary by location; treat screenshots as observations, not guaranteed rankings. Do not add third-party trackers until approved and privacy information reviewed.

## Rollback

This package changes website files only. Before publication, leave main unchanged; if a development commit needs rollback, use `git revert <commit>` on `fallous-v2-development` after confirming the commit and push only that branch. If published later and broken, use the verified host's previous production deployment or a reviewed revert. Do not restore or modify the D1 database for this website-only change.
