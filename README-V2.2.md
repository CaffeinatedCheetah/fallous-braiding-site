# Fallou's Website V2.2 — media, discovery and quote references

## What changed

- A responsive photo/video gallery with 16 photo looks (eight newly supplied photos plus eight existing photos) and four short, silent, original salon clips. Each has a stable reference identifier and a quote link.
- Filter by individual braids, cornrows/updos, curls/color, or twists. Videos load on demand; no autoplay and original audio tracks removed. Original TikTok branding remains visible in the clips.
- Authentic photos on the home, boho, and cornrows pages; related inspiration on additional style pages. An unconfirmed technique is not advertised as an exact knotless or box braid example. Ask the family to review classifications.
- Photo assets use compressed WebP, readable file names and descriptive alternative text. Cropping and small lighting corrections are CSS presentation adjustments; there is no generative alteration of the hairstyles in this package. Clicking a photo opens its underlying web image, where the original framing, including any screenshot bars, can still be visible.
- Each gallery reference can prefill the quote form. The prepared SMS contains the stable look ID and a readable title. Nothing is automatically submitted, booked or written to D1.
- Production build retains 16 distinct canonical pages, adds image entries to the sitemap, relevant social share images, and service breadcrumbs. Preview build is noindex. There is no guarantee of search ranking or video search features.
- No updates to the production website, database, admin Worker, Google profile, DNS, or hosting.

## Local review (Windows CMD)

Download the ZIP to your Downloads directory. Use a **new** directory so the uncommitted V2.1 checkout is protected. Execute these commands individually:

```cmd
mkdir "%USERPROFILE%\fallous-website-v22"
powershell -NoProfile -Command "Expand-Archive -LiteralPath '%USERPROFILE%\Downloads\Fallous-Website-V2.2.zip' -DestinationPath '%USERPROFILE%\fallous-website-v22' -Force"
cd /d "%USERPROFILE%\fallous-website-v22"
set FALLOUS_PREVIEW=
node build-site.mjs
node --test tests\seo.test.mjs tests\gallery-v22.test.mjs
set FALLOUS_PREVIEW=1
node build-site.mjs
python -m http.server 8767 --bind 127.0.0.1
```

Open http://localhost:8767/gallery/ and http://localhost:8767/. Use a separate CMD window to stop/restart or Ctrl+C in the server window. The supplied generated HTML is already noindex; the commands briefly regenerate normal production markup locally for testing, then restore preview markup before serving. Do not expose the local server to the internet.

## Family review checklist before any external branch push

1. Confirm permission to use each customer photo/video (including people in the background); check consent for children if relevant. Remove any media that should not be public. Noindex prevents ordinary indexing, not access to public files.
2. Review style labels, crop, lighting, video selections and existing watermark. Source photos and videos were kept unmodified in the original uploads; the package contains optimized web copies only. The washed-out copper-cornrow image cannot regain genuinely clipped highlight detail. Replace it with a higher-quality original when available.
3. Test gallery filters on phone and desktop, play clips, request a look and verify the reference is included in the text preview. Do not send a test message unless authorized.
4. Confirm opening hours, official prices before listing them, actual social links, salon address and phone. Continue using the quote workflow until public prices and booking intake have been approved.

## Apply to development branch after review only

The existing repository is CaffeinatedCheetah/fallous-braiding-site, branch fallous-v2-development. V2.1 may still have uncommitted edits. First preserve those edits in a separate backup or reviewed local commit; never blindly overwrite them.

Inspect with:

```cmd
cd /d "%USERPROFILE%\fallous-website-v21"
git branch --show-current
git status --short
```

Do **not** merge to main. After confirming consent, backup and the target branch, extract V2.2 over that checkout and review the diff. Run both test files using a regular local build, then regenerate preview markup. Do not push before verifying hosting production-branch settings and preview protection, because a branch push may automatically create an externally accessible deployment. Keep the existing Google verification HTML file and legacy assets in the repo. The ZIP overlays V2.1 files; it is not the complete Git repository. It does not contain .git, backups or credentials.

Rollback: leave the V2.2 preview folder separate. If applied to the checkout, restore the recorded pre-change commit/backup and regenerate the previous build. For a published branch preview, use the host's documented rollback or deploy the prior reviewed commit. Do not reset or delete uncommitted work. The database is untouched, so no database rollback is necessary.

## Test results

- Eight Node tests passed: V2.1 SEO and quote tests plus V2.2 reference consistency, filters, video assets and image sitemap.
- Local browser verification: mobile gallery showed 20 looks, color filter showed six, no horizontal overflow, and a click prefilled the intended hairstyle and gallery reference.
- All four MP4 clips were checked with ffprobe: 480 x 854 video, 10–13 seconds, no audio stream. No live deployment or real SMS was tested.

## SEO follow-through

After approval and an authorized production deployment, validate canonical pages and indexability, submit the production sitemap in Search Console, review the Google Business Profile and monitor impressions, clicks, calls and inquiries. Google documents descriptive image filenames, alt text, contextual placement and preferred image metadata: https://developers.google.com/search/docs/appearance/google-images. These clips enhance trust and gallery engagement; they are not dedicated watch pages and no video rich-result eligibility is promised.
