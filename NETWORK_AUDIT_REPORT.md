# Farminix Network Audit & Auto-Fix Report

**Date:** 2026-12-21  
**Target:** Production build (`next build` + `next start` at `http://127.0.0.1:3006`, `NODE_ENV=production`)  
**Viewports Tested:** Desktop (`1440×900`) and Mobile (`390×844`)  
**Method:** Real Chromium browser network capture (baseline → code fixes → fresh production rebuild → regression capture) + automated backend/header/ETag/security suite (`scripts/qa-smoke.mjs`).

> **Scope note:** All numbers below are real measured values captured from the local production build. Authenticated `/admin` CMS tabs, live PostgreSQL queries, and live Razorpay charges were not exercised with live credentials (local runtime has `DATABASE_URL` and Razorpay env vars unset). HAR files with cookies/tokens were intentionally not written to the repository.

---

## 1. Before-and-After Summary

| User action / Route | Baseline | After-Fix | Result |
|---|---:|---:|---|
| Homepage `/` (`1440×900` + full scroll) — total reqs | 115 | **106** | **-9** requests |
| Homepage `/` (`1440×900`) — image reqs (total / unique) | 29 / 25 | **23 / 23** | **-6** image reqs (`0` duplicate images) |
| Homepage `/` (`1440×900`) — `mobile-*` hero images loaded | 2 | **0** | Fixed (desktop no longer downloads mobile hero assets) |
| Homepage `/` — third-party hosts auto-loaded | 1 (`www.instagram.com`) | **0** | Fixed (click-to-load `"Load live Instagram feed"`) |
| Homepage `/` — 5s idle background requests | 0 | **0** | Verified |
| Header search (`r`→`ri`→`rice`→clear→`zzzznone`→clear→`rice`) — `/api/*` | 0 | **0** | Client-side search |
| Header search — suggestion thumbnail image reqs | 6 | **5** | **-1** (`farminix_rice_front.webp` cached on repeat search) |
| `/products` filter `"Spices"` (image reqs / API) | 4 (`3` img / `0` API) | **1 (`0` img / `0` API)** | **-3** repeated image reqs |
| `/products` filter `"Everything"` (image reqs / API) | 14 (`13` img / `0` API) | **1 (`0` img / `0` API)** | **-13** repeated image reqs |
| `/products` sort `"Price: Low to high"` | 0 | **0** | Purely client-side |
| `/product/farminix-family-choice-rice` (from search) | 7 (`0` API) | **7 (`0` API)** | Verified (`0` failed, `0` console errors) |
| `/checkout` (logged out) — `/api/payment/razorpay-key` | 1 (`200`) | **0** | Fixed (fetched only when signed in with non-empty cart) |
| `/admin` (login gate) — total reqs | 31 | **29** | **-2** requests (`0` failed, `0` console errors) |
| `/admin` (login gate) — `/api/customer-auth` & bare `/api/site-config` | 1 + 1 | **0 + 0** | Fixed (only `/api/site-config?session=1` runs) |
| Mobile `/` (`390×844` + full scroll) — total reqs | 96 | **91** | **-5** requests |
| Mobile `/` (`390×844`) — images | 23 | **19** | **-4** image reqs (`0` duplicates) |
| Mobile `/` (`390×844`) — desktop `banner-hero-*` downloaded | **4 / 4** | **0 / 4** | Fixed (no desktop banners downloaded on mobile) |
| Console errors (desktop & mobile) | 0 | **0** | Clean |
| Failed HTTP requests (`>=400`) | 0 | **0** | Clean |

---

## 2. Caching, ETag & Backend Measurements

| Endpoint / Asset | Baseline `Cache-Control` / `ETag` | After-Fix `Cache-Control` / `ETag` | Size / Local TTFB |
|---|---|---|---:|
| `/sites/farminix/banner-hero-ambassador.webp` | `public, max-age=0` (no override) | `public, max-age=604800, stale-while-revalidate=86400` | `70,516 B` |
| `/sites/farminix/farminix_logo.webp` | `public, max-age=0` | `public, max-age=604800, stale-while-revalidate=86400` | `115,936 B` |
| `/api/site-config` | `private, no-store, no-cache, must-revalidate` (no `ETag`) | `private, no-cache, must-revalidate` + `ETag: W/"r1-..."` → **`304 Not Modified`** | `49,767 B` (`15.8 ms`) |
| `/api/health` | `private, no-store, no-cache, must-revalidate` | `private, no-store, no-cache, must-revalidate` (`db=degraded` in prod when PG unset) | `103 B` |
| `/api/customer-auth` | `private, no-store, no-cache, must-revalidate` | unchanged (auth must stay `no-store`) | `35 B` (`6.9 ms`) |
| `/api/payment/razorpay-key` | `private, no-store, no-cache, must-revalidate` | unchanged (fetched only on authenticated checkout) | `48 B` (`10.8 ms`) |
| `/` (static HTML) | `s-maxage=31536000` | `s-maxage=31536000` | `194,555 B` |
| `/robots.txt`, `/sitemap.xml` | `public, max-age=0, must-revalidate` | unchanged | `162 B` / `4,751 B` |

---

## 3. Request Classification & Root-Cause Fixes

| Classification | Issue | Root Cause & File | Fix Applied |
|---|---|---|---|
| **UNNECESSARY** | All 4 desktop hero banners downloaded on `390px` mobile; 2 mobile hero images downloaded on `1440px` desktop | Unconditional 8-URL `preload()`, dual-viewport `loadAndDecodeImage()`, and `loading="eager"` on hidden slides in [HeroCarousel.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/HeroCarousel.tsx) | Media-scoped `preload()` (`min-width: 1024px` / `max-width: 1023px`), viewport-scoped background decoder, and `loading="lazy"` on inactive/hidden images (`0` cross-viewport downloads on both desktop and mobile). |
| **OPTIMIZABLE** | Repeated image downloads/revalidations across search, `/products` filters, and PDP navigation | Static images under `/sites/farminix/*`, `/images/*`, `/videos/*` returned `Cache-Control: public, max-age=0` in [next.config.ts](file:///c:/Users/dell/Downloads/Farminix/next.config.ts) | Added `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` header rules for `/sites/farminix/:path*`, `/images/:path*`, and `/videos/:path*`. |
| **UNNECESSARY** | `www.instagram.com` third-party iframe loaded automatically on homepage scroll | `SocialChannelCard.tsx` defaulted `loadEmbed` to `true` for Instagram | Defaulted Instagram to click-to-load (`"Load live Instagram feed"`), matching Facebook (`0` third-party hosts loaded on `/`). |
| **UNNECESSARY** | `/admin` login gate fetched `/api/customer-auth` and full `49.8 KB` `/api/site-config` | `StoreProvider` ran storefront startup fetches on every route including `/admin` in [StoreContext.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/StoreContext.tsx) | Skipped customer auth and storefront config startup fetches when `pathname` is `/admin*`; added `AbortController` cleanup and in-flight deduplication for `refreshSiteConfig()`. |
| **UNNECESSARY** | `/checkout` (logged out) fetched `/api/payment/razorpay-key` | Unconditional `useEffect` in [CheckoutView.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/CheckoutView.tsx) | Gated fetch behind `authReady && user && cart.length > 0` with `AbortController`. |
| **DUPLICATE / BUG** | `/admin` immediately re-fired 5 API calls on first keystroke and polled every 15s even in hidden tabs | `hasChanges` was in the `useEffect` dependency array with no `document.hidden` check in [AdminView.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/AdminView.tsx) | Switched to `hasChangesRef`, paused polling when `document.hidden`, slowed idle cadence from `15s` → `30s`, and refreshed once when tab regains focus. |
| **OPTIMIZABLE** | `/api/site-config` (`49.8 KB`) had no `ETag` / `304 Not Modified` | `jsonNoStore` returned `no-store` with no validator in [site-config/route.ts](file:///c:/Users/dell/Downloads/Farminix/src/app/api/site-config/route.ts) | Added weak `ETag` (`inventoryRevision` + SHA-1 prefix) returning `304 Not Modified` on matching `If-None-Match` (`?session=1` stays `no-store`). |
| **OPTIMIZABLE** | `/orders` refetched on every window `focus` event | No focus cooldown in [OrdersView.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/OrdersView.tsx) | Throttled `focus` refresh to at most once every `30s`. |
| **REQUIRED (normal)** | `37–39` `?_rsc=` link prefetch calls on `/`; `3` `status: 0→200` `_rsc` entries | Normal Next.js App Router `<Link>` viewport prefetching | Left untouched (expected behavior; keeps navigation instant). |

---

## 4. All Secondary Routes Audited (Baseline Production Sweep)

Every route returned `HTTP 200`, `0` failed requests (`>=400`), `0` duplicate URLs, and `0` third-party requests:

`/essentials` (74 reqs, 2 API), `/recipes` (71 reqs, 2 API), `/blog` (82 reqs, 2 API), `/offers` (71 reqs, 2 API), `/about` (72 reqs, 2 API), `/reach-out` (75 reqs, 2 API), `/queries` (71 reqs, 2 API), `/careers` (70 reqs, 2 API), `/manufacturer` (71 reqs, 2 API), `/privacy-policy` (64 reqs, 2 API), `/orders` logged out (71 reqs, 2 API), `/checkout` logged out (65→0 Razorpay key calls), `/admin` login gate (31→29 reqs, `1` session check only).

---

## 5. Verification & Security Checks Passed

- **`npm run typecheck`** (`tsc --noEmit`) — **PASS (0 errors)**
- **`npm run lint`** (`eslint`) — **PASS (0 errors, 0 warnings)**
- **`npm run build`** — **PASS (52/52 routes compiled cleanly)**
- **`BASE_URL=http://127.0.0.1:3006 node scripts/qa-smoke.mjs`** — **31 / 31 PASS**, including:
  - All 10 security headers present, `X-Powered-By` hidden, `X-XSS-Protection: 0`, `X-Robots-Tag: noindex, nofollow, noarchive` on APIs & `/admin`
  - `/api/site-config` `ETag` present and returns `304 Not Modified` on matching `If-None-Match`
  - View Page Source free of secrets/hashes; `.js.map` probe `404`
  - Cross-origin `POST`s, `Sec-Fetch-Site: cross-site`, and cross-origin admin logout blocked (`403`)
  - Oversized `>256 KB` JSON body rejected (`400`)
  - All 6 unauthenticated admin endpoints rejected (`401`)
  - Payment verify/webhook endpoints fail closed (`503` when secrets unset)
  - Cross-account IDOR isolation verified (`User B` cannot view or link `User A`'s order)

---

## 6. Remaining Items / Notes

- **Unreferenced 815 KB asset:** `public/sites/farminix/dry-fruits-collection.webp` (`834,690 B`) has `0` references in the repository. It is not downloaded on any page, so it does not hurt load speed, and was left untouched rather than deleted without confirmation.
- **Note on `next start` with `output: "standalone"`:** Production Docker deploys run `node server.js` inside the standalone runner image (matching `Dockerfile`); local testing used `next start -p 3006`.
- **Authenticated `/admin` & live PostgreSQL / Razorpay:** Re-run the polling check once signed in to `/admin` with real credentials on your Hostinger KVM 2 VPS, and verify `BASE_URL=https://farminix.in npm run test:api` after deployment.
