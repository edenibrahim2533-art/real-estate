# EthioEstate — Login-First Access Policy

**Status:** Approved requirement (client instruction, 1 January 2027)
**First implemented in:** commit `99ca5f3`
**Supersedes:** the earlier public property browsing model (matrix row P1-02).

## Rule

Property data is private. A visitor must sign in before EthioEstate shows any listing, price, photo, project unit, map marker or contact detail.

## Before login

| Allowed | Not allowed |
| --- | --- |
| Promotional landing page (hero image, short introduction, search form, category illustrations, platform benefits, List Your Property call to action) | Listings, featured or latest properties, prices |
| Login, register, forgot password and reset password pages | Property detail pages and search results |
| General category illustrations and the search form | Map markers, project units, floor plans, 3D models, panoramas, videos |
| General architecture images in `public/images` | Agent, agency, developer and owner profiles and contact details |
| Push notifications and health endpoint | Uploaded media (`/api/uploads/**`) for guests |

The homepage server component stops before it reads the database when no session exists. No property record is loaded or sent to the browser.

## Search, category and property links before login

1. The visitor sends the search form or selects a category or property link.
2. The server guard answers with `307` to `/login?next=<full target URL>`.
3. After login or registration, the browser returns to that exact target.

`next` values must start with a single `/`. Other values fall back to `/`.

## After login

The marketplace is complete: advanced search, location search, categories, latest and featured properties, prices, map search, off-plan projects, units, verified agents, favorites, notifications and account pages. All records come from the database.

## Server-side protection

Guards live in `src/lib/public-access.ts` and in each route handler. Hiding cards in the browser is not used as protection.

| Area | Guard |
| --- | --- |
| Pages | `requireListingAccess()` in search, map, property details, projects and project tabs, agents, agencies, developers, owners, saved. `requireUser()` / `requireRole()` in messages, workspace and all role portals. |
| Metadata | Property, project, agent, agency and developer pages return generic titles and no property data to guests. |
| APIs | `401` for guests on properties, projects, project units, project milestones, agents directory, uploads, favorites, notifications and other private routes. |
| Roles | `403` for wrong roles. Record ownership is checked on property edits. Admin routes require the admin role. |
| Media | `/api/uploads/**` requires a session and sends `Cache-Control: private, no-store`. |
| Caching | Middleware sends `Cache-Control: private, no-store, max-age=0` for documents. |
| Service worker | `public/sw.js` caches only `/_next/static`, `/images` and `/icons`. It never stores pages or API responses. Logout deletes all Cache Storage entries. |
| Logout | The server deletes the session row first. The old token then fails with `401`. |

## Session lifecycle

- Session tokens are random 32-byte values in an `httpOnly`, `sameSite=lax` cookie.
- Session lifetime is 30 days. An expired session row is rejected and deleted on first use.
- Logout deletes the session row and clears the cookie, user state, favorites state and Cache Storage, then opens the public landing page.

## Tests

`scripts/login-first-security-check.mjs` checks guest redirects, guest API failures, page source leaks, cross-account edits, role authorization, role-switch attempts, session expiration, logout invalidation and the service worker cache policy.

## Open items

- Uploaded media is protected by login only. Per-owner or per-listing media authorization needs a media metadata table that maps each key to its owner and listing.
- Static files in `public/images` are general architecture pictures. They contain no property records.
- Native Android and iOS builds share these APIs. Build and device tests are tracked separately in `documentation/MOBILE_APPS.md`.
