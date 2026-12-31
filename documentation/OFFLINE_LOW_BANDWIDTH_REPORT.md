# Offline and Low-Bandwidth Evidence

**Date:** 31 December 2026
**Build measured:** production build (`next build` → `next start`, 127.0.0.1:3100)
**Script:** `scripts/low-bandwidth-check.mjs`

## What was measured

The script fetches real routes from the production server, measures raw and gzip body bytes,
and estimates load time with two fixed network profiles:

- Slow 2G: 400 kbps down (50 kB/s) plus one 500 ms round trip.
- Slow 3G: 1.6 Mbps down (200 kB/s) plus one 300 ms round trip.

Time estimates use gzip size, so they are lower bounds for a full browser load (fonts and
images are not included). They are not a browser throttling trace.

## Results

| Route | Raw | Gzip | Dev-less server time | Slow 2G estimate | Slow 3G estimate |
| --- | --- | --- | --- | --- | --- |
| `/` landing page | 101.8 kB | 15.6 kB | 25 ms | ~0.8 s | ~0.4 s |
| `/search` property search | 127.1 kB | 13.7 kB | 27 ms | ~0.8 s | ~0.4 s |
| `/api/properties?limit=12` public catalogue API | 16.9 kB | 3.4 kB | 5 ms | ~0.6 s | ~0.3 s |
| `/offline` fallback page | — | 4.6 kB | — | — | — |

Budgets: landing page gzip ≤ 250 kB (measured 15.6 kB), public catalogue API gzip ≤ 100 kB
for 12 listings (measured 3.4 kB).

## Automated checks (9/9 pass)

1. `/manifest.webmanifest` is served with name, `start_url`, standalone display and 3 icons.
2. `/sw.js` precaches `/offline` and contains network-first (public catalogue) and cache-first
   (static assets) handlers.
3. `/offline` renders (200).
4. `/`, `/search` and `/api/properties?limit=12` respond 200.
5. Public catalogue API returns at most 12 items and only published listings.
6. Public catalogue API fits the 100 kB gzip budget.
7. Landing page fits the 250 kB gzip budget.

## Bilingual offline page

With `ee_lang=am`, `/offline` returns the Amharic heading `ከመስመር ውጭ ነዎት` and button
`እንደገና ይሞክሩ` (server-rendered check).

## Limits

- The evidence proves payload sizes and that the offline assets are present and correct.
- A real browser offline navigation test (DevTools offline mode with service worker active)
  was not run in this pass. It remains on the verification checklist for the staging test with
  the client.
- Native offline toasts use `@capacitor/network`; they were not tested on a device.
