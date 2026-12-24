# V2.6 - Motion gallery

- Nine newly supplied source videos have been cut to their strongest 6–16 second sections; the duplicate was not added. The four existing clips and all 16 existing photo cards remain.
- 13 playable gallery videos appear first; filters and Request this look links continue to work for all 29 references. Each clip has its own stable reference ID. The selected video appears by its descriptive title in the customer's prepared text. No message is actually sent by the website.
- Actual H.264 MP4 motion, source watermarks unchanged, 480 x 854, all sound removed. Preload none; posters are optimized WebP. One sufficiently visible clip may loop silently at a time when the browser permits. Native controls play and pause any clip. Visitors may disable previews at any time; reduced-motion and data-saver settings default to off. No third-party video embeds or additional tracking.
- The new clips are from the supplied media, not generated footage. Service labels are visual descriptions and exact braiding techniques should be confirmed by the salon. Before public deployment, confirm consent of all identifiable customers and background people.
- The gallery is video-first to show craftsmanship and movement, with photos still available below. No SEO guarantees, pricing, hours, directions, backend, hosting, or analytics changes were made in this release.
- Tests: 25 Node tests passed locally. All nine new MP4s decoded with distinct frames, 480 x 854, one video stream and no audio. A live browser playback test could not complete because the local browser-debug endpoint was unreachable; verify native playback on the Netlify preview before publishing.

## Release (Windows Command Prompt)

Apply from a clean branch based on the V2.5 main branch. Run each command separately. The binary patch includes all 9 MP4 files and 9 WebP posters; do not download the raw social-media videos separately.

```cmd
cd /d C:\Users\user\fallous-website-v21
git status --short
git fetch origin
git switch -c fallous-v2-motion-gallery origin/main
git apply --check "C:\Users\user\Documents\Codex\2026-12-22\how\outputs\Fallous-V2.6-Motion-Gallery.patch"
git apply "C:\Users\user\Documents\Codex\2026-12-22\how\outputs\Fallous-V2.6-Motion-Gallery.patch"
set "FALLOUS_PREVIEW="
node build-site.mjs
node --test tests\*.test.mjs
git status --short
```

Before pushing, check customer publication consent, confirm the intended deployment target, and verify preview access protections. Run a private local preview if desired. After review:

```cmd
git add .
git commit -m "Website V2.6 - playable salon video gallery"
git -c http.version=HTTP/1.1 push -u origin fallous-v2-motion-gallery
```

Open the pull request, wait for Netlify checks, review the preview on desktop and mobile: scroll to a video, confirm motion, pause previews, play a card manually, filter by style, and click Request this look to see the prefilled quote. Merge only after permission and review.

## Source clip selection

| Video title | Source clip | Selected seconds | Duration | Web bytes |
|---|---:|---|---:|---:|
| Brown cornrow bun | 7 | 1.4–8.6, 10.8–17.4 | 14s | 1,993,974 |
| Golden-brown boho braids | 8 | 2.5–9.4, 13.2–21.8 | 16s | 2,240,272 |
| Multicolored cornrow ponytail | 10 | 1.4–3.7, 41.5–47.8, 49–50.6 | 10s | 1,502,004 |
| Long highlighted individual braids | 6 | 21.4–28.8, 32.2–35.1 | 10s | 1,533,561 |
| Brown twists with curly ends | 4 | 2.5–7, 8.6–11.2 | 7s | 1,072,851 |
| Fine individual braids | 3 | 8.5–15.7, 16.1–23.8 | 15s | 1,941,624 |
| Short curly braids | 5 | 6–10.7, 14.4–16.2 | 6s | 1,007,386 |
| Dark boho braids | 2 | 11.7–17.6, 21.5–24.2 | 9s | 1,293,949 |
| Long black boho braids | 1 | 4–10.6, 12.9–15 | 9s | 1,307,527 |
