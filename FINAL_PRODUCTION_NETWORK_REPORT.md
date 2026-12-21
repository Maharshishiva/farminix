# Farminix Final Local Production Network & Readiness Report

**Date:** 2026-12-21  
**Primary Test Mode:** **Local-Only** (requested by user — live site check stopped immediately upon request)  
**Target Server Tested:** Real standalone production runner (`node .next/standalone/server.js` at `http://127.0.0.1:3006`, `NODE_ENV=production`) matching [Dockerfile](file:///c:/Users/dell/Downloads/Farminix/Dockerfile)  
**Automated Suites:** `scripts/qa-smoke.mjs` (`31/31 PASS`), authenticated local admin & payment suite (`24/24 PASS`), local Razorpay HMAC/webhook suite (`PASS` with fake test secrets), Chromium regression check (`1440×900` & `390×844`).

> **Strict Honesty Note:** No credentials, tokens, cookies, or PII are included in this report. PostgreSQL live queries, real Razorpay test-mode gateway API calls, and live Hostinger KVM 2 cutover were **not tested** locally because `DATABASE_URL`, `PG*`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `psql`, and `docker` are not configured on this machine. All results marked `PASS` below were actually executed and measured.

---

## 1. Executive Summary & Deployment Discovery

- **Storefront, APIs, Admin Auth/CMS, IDOR Isolation, Security Headers, Source Maps, and Dependencies:** All verified passing on the standalone Next.js 16.4.6 production build.
- **Additional Bugs Caught & Fixed in This Pass:**
  1. **`customerApi.ts` silently defeated `ETag` revalidation** (`cache: "no-store"` was placed after `...options`) and sent `Content-Type: application/json` on bodyless `GET`/`DELETE` requests.
  2. **`GET /api/site-config/orders` leaked a duplicate `40 KB` product catalog** on every `/admin` poll (`40,018 B` → **`1,610 B`**, **−96.0% payload**), and read the full config JSONB just to fetch `inventoryRevision`.
  3. **`AdminView.tsx` over-polled & refetched redundantly:** polled `/api/health` every `30s`, omitted `cache: "no-cache"` on `/api/site-config`, called redundant `refreshSiteConfig()` after `PUT /api/site-config`, and triggered `5` refetches after every order status `PATCH`.
  4. **`EnquiriesTab.tsx` fired a duplicate mount fetch** for `/api/site-config/queries?page=0&trash=0` even though `AdminView` had already loaded page `0`.
  5. **`admin-users.ts` used `SELECT * FROM users`** instead of explicit non-secret column projection (avoiding loading `password_hash`).
  6. **`database/schema.sql` lacked an expression index** for Razorpay webhook order reconciliation (`payment_details->>'razorpay_order_id'`).
  7. **`/api/payment/verify-signature`** lacked customer authentication and rate limiting.
  8. **`/api/payment/webhook`** lacked a `256 KB` payload size cap (`413`).
  9. **`/api/site-config` `If-None-Match`** only matched exact single tokens instead of comma-separated header lists.
  10. **`deploy/nginx-farminix.conf`** did not explicitly enable `gzip_types` for `application/json`.
- **Pre-Switch Read-Only Discovery (historical baseline before user switched to local-only):**
  - Initial DNS/header probe showed `https://farminix.in` (`187.127.136.26`) currently serves an **older Express build** (`X-Powered-By: Express`, `958 B` HTML shell, `Last-Modified: 07 Dec 2026`, `/api/site-config` `215,168 B` raw with `no-store` and no `Content-Encoding`, `/api/newsletter` and `/api/careers` returning `404`, and missing CSP/HSTS/X-Frame-Options/X-Content-Type-Options headers), though its `/api/health` reported `"PostgreSQL (Connected)"` and `"razorpayConfigured": true` (and `users`/`orders` arrays on `/api/site-config` had length `0` with no `razorpayKeySecret`). Live checking was **stopped immediately** when the user requested local-only testing.

---

## 2. Before-and-After Performance & Network Results

### A. Storefront & Route Benchmarks (`127.0.0.1:3006` Standalone Production)

| Route / Interaction | Prior Baseline (`NETWORK_AUDIT_REPORT.md`) | Latest Local Check | Status |
|---|---:|---:|---|
| `/` Desktop (`1440×900` + full scroll) total reqs | 115 → 106 | **106** (`2` API, `0` 3rd-party, `0` `mobile-*`) | `PASS` |
| `/` Desktop images (total / unique) | 29 / 25 → 23 / 23 | **23 / 23** (`0` duplicates) | `PASS` |
| `/` Mobile (`390×844` + full scroll) total reqs | 96 → 91 | **77** settled (`4` cancelled `_rsc`/CSS `0` entries) | `PASS` |
| `/` Mobile images / desktop `banner-hero-*` | 23 (`4/4` desktop) → 19 (`0/4`) | **18 / 18** (`0` desktop banners) | `PASS` |
| Header search (`r`→`ri`→`rice`→clear→`zzzznone`→clear→`rice`) | 0 API / 6→5 imgs | **0 API** / 10 img fetches (`5` unique × 2) | `PASS` |
| `/product/farminix-family-choice-rice` | 7 reqs / 0 API | **7 reqs / 0 API** (`3` img, `2` font, `2` JS) | `PASS` |
| `/products` filter `Spices` / `Everything` / sort | 4/14 → 1/1 | `8` (`7` img, `0` API) / `1` (`0` img) / `1` (`0` API) | `PASS` |
| `/checkout` (logged out) Razorpay key fetch | 1 → 0 | **0** (`/api/payment/razorpay-key`) | `PASS` |
| `/admin` (login gate) auth & config calls | `customer-auth: 1`, `site-config: 1` | **`customer-auth: 0`**, **`site-config: 0`**, `?session=1: 1` | `PASS` |
| Console errors & HTTP `>=400` failures | 0 / 0 | **0 / 0** | `PASS` |

> **Note on browser `reload()` ETag check:** In Chromium sandbox (`webview_browser`), `page.reload()` received `200 OK` without sending `If-None-Match` (the sandbox API did not expose transfer sizes or `page.evaluate`, and `customerApi` was sending `Content-Type: application/json` on `GET` requests during that run — now fixed). Direct HTTP verification against `node .next/standalone/server.js` confirmed both single and comma-separated `If-None-Match` return **`304 Not Modified` (`0` bytes, `3.8–4.4 ms`)**. Note also Next.js's `GET /api/site-config` response includes `Vary: rsc, next-router-state-tree, ... Accept-Encoding`; verify in normal Chrome DevTools Network tab after deployment that reload revalidates with `304`.

### B. Backend & Authenticated Admin API Benchmarks (`node .next/standalone/server.js`)

| Endpoint | Before Fix | After Fix | Latency (Local In-Memory) | Status |
|---|---:|---:|---:|---|
| `GET /api/site-config` | `49,767 B` (`cache: "no-store"` forced by client) | `49,767 B` decoded, `gzip`, `ETag`, `private, no-cache` | `7.1 ms` | `PASS` |
| `GET /api/site-config` (`If-None-Match` exact) | Not sent by `customerApi` | **`304 Not Modified` (`0 B`)** | `3.8 ms` | `PASS` |
| `GET /api/site-config` (`If-None-Match` list) | `200` (exact match only) | **`304 Not Modified` (`0 B`)** | `4.4 ms` | `PASS` |
| `GET /api/site-config/orders` (2 orders) | **`40,018 B`** (embedded full product catalog) | **`1,610 B`** (`noDupProducts=true`, **−96.0%**) | `3.4 ms` | `PASS` |
| `PATCH /api/site-config/orders` | Followed by 5-call full admin refetch | Updates state directly from returned `order` | `3.3 ms` | `PASS` |
| `GET /api/site-config/users` | `SELECT * FROM users` (loaded `password_hash`) | Explicit non-secret projection (`981 B`, `0` hashes) | `4.3 ms` | `PASS` |
| `GET /api/site-config/users?customerId=...` | `SELECT * FROM users` | Explicit non-secret projection + order history | `3.0 ms` | `PASS` |
| `GET /api/site-config/queries?page=0&trash=0` | Duplicate mount fetch on Enquiries tab | Initial rows passed from `AdminView` (`0` dup fetch) | `3.1 ms` | `PASS` |
| `GET /api/health` on `/admin` | Polled every `30s` (`2 req/min`) | Fetched **once** on login (`0` poll calls) | `2.7 ms` | `PASS` |
| `PUT /api/site-config` (stale rev) | `409 STALE_CONFIG` | **`409 STALE_CONFIG`** | — | `PASS` |
| `PUT /api/site-config` (valid + ETag) | Followed by redundant `refreshSiteConfig()` | Rev `2→3`, old `ETag` → `200`, new `ETag` → `304` | `6.2 ms` | `PASS` |
| `GET /api/newsletter` & `/api/careers` (admin) | Untested authenticated locally | `200 OK` (`401` unauthenticated) | `2.7 / 3.2 ms` | `PASS` |

---

## 3. Files Changed in This Pass

- [customerApi.ts](file:///c:/Users/dell/Downloads/Farminix/src/lib/farminix/customerApi.ts) — respect caller `cache` option (`options.cache ?? "no-store"`); only attach `Content-Type: application/json` when `options.body !== undefined`.
- [site-config/route.ts](file:///c:/Users/dell/Downloads/Farminix/src/app/api/site-config/route.ts) — support comma-separated `If-None-Match` lists.
- [AdminView.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/AdminView.tsx) — `cache: "no-cache"` on `/api/site-config`, one-time `/api/health` fetch on auth, removed redundant `refreshSiteConfig()` after publish, tracked `enquiriesTotal` and passed initial enquiries to `EnquiriesTab`, updated order status directly from `PATCH` response.
- [EnquiriesTab.tsx](file:///c:/Users/dell/Downloads/Farminix/src/components/sites/farminix/admin/EnquiriesTab.tsx) — accept `initialEnquiries`/`initialTotal` and skip redundant mount fetch for inbox page `0`.
- [db.ts](file:///c:/Users/dell/Downloads/Farminix/src/lib/server/db.ts) — added lightweight `getInventoryRevision()` helper to avoid reading the full `config` JSONB for revision checks.
- [orders.ts](file:///c:/Users/dell/Downloads/Farminix/src/lib/server/orders.ts) — removed duplicate `products` catalog from `GET /api/site-config/orders` and switched to `getInventoryRevision()`.
- [admin-users.ts](file:///c:/Users/dell/Downloads/Farminix/src/lib/server/admin-users.ts) — replaced `SELECT * FROM users` with explicit non-secret columns (`password_hash` never queried).
- [schema.sql](file:///c:/Users/dell/Downloads/Farminix/database/schema.sql) — added `idx_orders_rzp_order_id` expression index on `orders ((payment_details->>'razorpay_order_id'))`.
- [verify-signature/route.ts](file:///c:/Users/dell/Downloads/Farminix/src/app/api/payment/verify-signature/route.ts) — added customer authentication (`401`) and per-IP/user rate limiting (`429`).
- [webhook/route.ts](file:///c:/Users/dell/Downloads/Farminix/src/app/api/payment/webhook/route.ts) — added `256 KB` payload size cap (`413`).
- [nginx-farminix.conf](file:///c:/Users/dell/Downloads/Farminix/deploy/nginx-farminix.conf) — enabled explicit `gzip_types` including `application/json`.

---

## 4. Verification Matrix (Honest Status)

| Area | Status | Evidence |
|---|---|---|
| TypeScript (`tsc --noEmit`), ESLint, `next build` (52/52) | **TESTED — PASS** | Exit code `0`, `0` warnings/errors |
| Source maps & production dependencies | **TESTED — PASS** | `0` `.map` files in `.next/static`; `npm audit --omit=dev`: `0` vulnerabilities |
| Security headers, CSRF, rate limits, source exposure | **TESTED — PASS** | `scripts/qa-smoke.mjs` **`31/31 PASS`** on `node .next/standalone/server.js` |
| Customer auth, COD orders, idempotency, IDOR isolation | **TESTED — PASS** | `qa-smoke.mjs` + local admin suite (`User B` cannot view or link `User A`'s order; private `adminNotes` hidden from customer) |
| Authenticated `/admin` APIs & CMS round-trip | **TESTED — PASS** | **`24/24 PASS`** (`orders`, `PATCH`, `users`, `user detail`, `queries` reply/trash/restore, `newsletter`, `careers`, `PUT` + `409 STALE_CONFIG` + `ETag`) |
| Razorpay HMAC & webhook verification logic | **TESTED — PASS (fake local secrets)** | `verify-signature`: unauth `401`, no-secret `503`, bad HMAC `400`, valid HMAC `200`; `webhook`: missing `400`, bad `400`, `>256 KB` `413`, valid HMAC `200`, no-secret `503`; `create-order`: no-key `503`, bad-fee `409` |
| Browser storage keys (static code inspection) | **PARTIAL (code verified)** | `localStorage` holds only `farminix_clone_cart_v1`, `farminix_clone_wishlist_v1`, `farminix_clone_coupon_v1`, `farminix_recently_viewed`, `farminix_clone_social_urls_v1`, `farminix-blog-saved-v1`; auth cookies are `HttpOnly` + `SameSite=Lax`. Browser sandbox blocked runtime `localStorage`/`document.cookie` enumeration. |
| Real PostgreSQL connectivity, migrations & `EXPLAIN ANALYZE` | **NOT TESTED LOCALLY** | No local `DATABASE_URL`, `PG*`, `psql`, or `docker`. Schema syntax/indexes reviewed statically (`database/schema.sql`). |
| Live Razorpay test-mode gateway order creation / capture | **NOT TESTED LOCALLY** | No `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` configured locally. Only fail-closed and local HMAC/webhook paths were tested. |
| Authenticated `/admin` UI rendered click-through in Chromium | **NOT TESTED** | APIs were tested end-to-end; browser login was skipped to avoid passing admin credentials into the browser worker. |
| Live `https://farminix.in` deployment | **NOT TESTED (by request)** | Stopped immediately when user requested local-only testing. |

---

## 5. Remaining Risks & Pre-Deployment Checklist

1. **Stateless Admin Session Cookie:** `DELETE /api/site-config` expires the browser cookie (`Max-Age=0`), which logs out the browser cleanly, **but** the HMAC-signed token itself remains valid until expiration if copied beforehand (verified in local test: `noteStatelessCookie=true/200`). Consider persisting active admin session JTIs in the existing `admin_sessions` table for instant server-side revocation.
2. **Cookie `Secure` Attribute:** Locally over HTTP `127.0.0.1`, cookies are `HttpOnly; SameSite=Lax` (no `Secure` flag over HTTP). Confirm `X-Forwarded-Proto: https` is forwarded by Nginx on Hostinger KVM 2 so production cookies include `Secure`.
3. **Unreferenced Asset:** `public/sites/farminix/dry-fruits-collection.webp` (`834,690 B`) has `0` references anywhere in the repo (never downloaded; safe to remove later if unwanted).
4. **Live Cutover Warning (Do NOT run blindly!):** Remember the VPS (`187.127.136.26`) currently runs an older Express app with **live PostgreSQL + Razorpay**. Before ever deploying this Next.js 16 app:
   - Run `pg_dump` backup of the live database first.
   - Verify whether to reuse the existing host PostgreSQL instance (instead of starting a fresh empty Docker `postgres` container in `docker-compose.yml`).
   - Preserve live `RAZORPAY_*`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` env vars inside `.env` (never commit them).
   - Switch Git `origin` to your new dedicated Farminix GitHub repository URL before pushing or enabling GitHub Actions auto-deploy.
   - After cutover, verify in real PostgreSQL + Razorpay test mode: `GET /api/health` (`"database":"connected"`), `BASE_URL=https://farminix.in node scripts/qa-smoke.mjs`, `EXPLAIN ANALYZE` on `orders` / `customer_enquiries` / `idx_orders_rzp_order_id`, and authenticated `/admin` UI tab switching + `304` DevTools check.

---

**Deployment Readiness Status:** **READY FOR STAGING / POSTGRES + RAZORPAY VERIFICATION** (codebase, standalone build, security controls, and local API/UI regressions all pass; do not push or deploy until PostgreSQL cutover plan, new GitHub repo URL, and explicit deployment approval are confirmed).
