# Product Issues Backlog — v1.0.0

| Field | Detail |
| --- | --- |
| Project | PDF Digital Bookstore |
| Source | [MILESTONES.md](./MILESTONES.md) |
| Granularity | PR-sized (≈ 1–3 days per issue) |
| M6 style | Epic + child issues per release |
| Status | Created in GitHub — see [issues](https://github.com/josephsamimmanuel/online-store-01/issues) and [milestones](https://github.com/josephsamimmanuel/online-store-01/milestones); mapping in `github-issue-map.json` |

---

## Conventions

| Field | Rule |
| --- | --- |
| Title | Prefixed `[M#]` or `[M6.x]` |
| Acceptance criteria | Live as checklists inside each issue (from MILESTONES.md) — not separate issues |
| Labels | Inherit from the parent milestone / release |
| Depends on | Blocking issue IDs |
| Epic | M6 only — one epic per release (6.1–6.10); children are the PR-sized work |

---

## Dependency reminder

```
M1 → M2 → M4 → M5
M1 → M3 → M4 → M5
M6 epics: local after M1; staging QA after M5
```

---

## Totals

| Area | Count |
| --- | --- |
| M1–M5 | 24 |
| M6 epics | 10 |
| M6 children | 35 |
| **Total** | **69** |

---

## M1 — Monorepo Foundation + Test Suite Setup

**Milestone labels:** `milestone`, `setup`, `testing`, `priority:critical`

| ID | Title | Depends on | Scope |
| --- | --- | --- | --- |
| M1-01 | `[M1] Root workspace + tooling (npm workspaces, tsconfig, nvm, prettier)` | — | Root `package.json` with workspaces; root scripts (`test`, `test:*`, `build`); `.nvmrc` / `.node-version` → `24.14.0`; `.gitignore`, `.editorconfig`, `.prettierrc`; `tsconfig.base.json` strict + path alias roots |
| M1-02 | `[M1] Shared package — types + Zod schemas` | M1-01 | `shared/types/` (Book, Order, User, Review); `shared/schemas/` Zod exports; `shared/package.json` workspace entry |
| M1-03 | `[M1] Server scaffold — Express, /health, env, DB, Jest` | M1-01, M1-02 | Express 5 skeleton (`app.ts`, `server.ts`); `GET /health`; Zod env validation; Mongoose connect util; Jest 30 + ts-jest + coverage thresholds; `mongodb-memory-server` setup; `health.test.ts` |
| M1-04 | `[M1] Server tests — env validation + shared schema tests` | M1-03 | `env.test.ts` (missing vars rejected); `schemas.test.ts` (valid/invalid book parse) |
| M1-05 | `[M1] Buyer-app scaffold — Vite, RTK, Tailwind, Vitest, MSW` | M1-01, M1-02 | Vite 6 + React 19; React Router 7 placeholder Home; Redux Toolkit + empty `authSlice`; RTK Query `booksApi` stub; Tailwind 4 + DaisyUI 5; Vitest + jsdom + RTL + MSW; `App.test.tsx` |
| M1-06 | `[M1] Admin-app scaffold — Vite, RTK, Tailwind, Vitest, MSW` | M1-01, M1-02 | Mirror of buyer-app with own store + `adminBooksApi` stub; `App.test.tsx` |
| M1-07 | `[M1] E2E package — Playwright config + smoke placeholder` | M1-05 | Playwright 1.62.1; Chromium/Firefox/WebKit; `E2E_BASE_URL`; HTML reporter; `smoke.spec.ts` (skipped in CI until M5) |

### M1 acceptance (milestone-level)

- [ ] `npm run build` succeeds for all packages with zero TS errors
- [ ] `npm run test:server` / `test:buyer` / `test:admin` pass with coverage reports
- [ ] `GET /health` returns `200 { status: "ok" }` locally
- [ ] `@shared/types` and `@shared/schemas` resolve in server, buyer-app, admin-app
- [ ] Strict mode; no `any` TypeScript errors

---

## M2 — GitHub Actions CI Pipeline

**Milestone labels:** `milestone`, `ci`, `github-actions`, `priority:critical`  
**Depends on:** M1

| ID | Title | Depends on | Scope |
| --- | --- | --- | --- |
| M2-01 | `[M2] CI workflow test.yml — parallel package tests on push` | M1 complete | Push trigger; jobs `test-server`, `test-buyer`, `test-admin`; Node 24; `npm ci`; coverage artifacts |
| M2-02 | `[M2] CI workflow pr.yml — tests + Playwright e2e on PR to main` | M2-01 | PR to `main`; parallel package tests; `e2e` job after tests; start server + buyer-app; upload Playwright HTML report always |
| M2-03 | `[M2] .env.example files for server, buyer-app, admin-app` | M1 | One `.env.example` per package with placeholders only; no real secrets |
| M2-04 | `[M2] Configure GitHub secrets + document branch protection` | M2-01, M2-02 | Repo secrets (`MONGODB_TEST_URI`, JWT secrets, `VITE_API_BASE_URL`, `E2E_BASE_URL`); document required checks on `main` (no force-push) |

### M2 acceptance (milestone-level)

- [ ] Push with passing tests → all CI jobs green
- [ ] Deliberately failing test → relevant job red
- [ ] Failing required check blocks merge to `main`
- [ ] Playwright HTML + coverage artifacts uploaded
- [ ] No secrets in committed files

---

## M3 — Docker Containerisation + Local Compose

**Milestone labels:** `milestone`, `docker`, `devops`, `priority:high`  
**Depends on:** M1

| ID | Title | Depends on | Scope |
| --- | --- | --- | --- |
| M3-01 | `[M3] Server Dockerfile (multi-stage) + .dockerignore` | M1 | Multi-stage `node:24-alpine`; builds shared + server; production image = compiled JS only; root/package `.dockerignore` |
| M3-02 | `[M3] Buyer-app Dockerfile + nginx.conf` | M1 | Multi-stage Vite build; Nginx alpine serve; SPA `try_files`; gzip; `VITE_API_BASE_URL` build ARG |
| M3-03 | `[M3] Admin-app Dockerfile + nginx.conf` | M1 | Same pattern as buyer-app |
| M3-04 | `[M3] Root docker-compose.yml (mongo, api, buyer, admin)` | M3-01, M3-02, M3-03 | mongo:8, api:4000, buyer:3000→80, admin:3001→80; volumes; env_file; `depends_on` |
| M3-05 | `[M3] Add docker-build job to CI test.yml` | M2-01, M3-04 | `docker compose build` + `up -d` + health curl retry + `down` on every push |

### M3 acceptance (milestone-level)

- [ ] `docker compose up --build` succeeds
- [ ] API health + buyer/admin apps load locally
- [ ] Buyer can reach API (no CORS errors)
- [ ] Mongo volume persists across container restart
- [ ] Production images contain no `.env`, TS source, or devDependencies
- [ ] CI `docker-build` job passes

---

## M4 — CloudClusters VPS Staging Deployment

**Milestone labels:** `milestone`, `deployment`, `vps`, `staging`, `priority:high`  
**Depends on:** M2, M3

| ID | Title | Depends on | Scope |
| --- | --- | --- | --- |
| M4-01 | `[M4] Provision VPS — user, UFW, Docker, GHCR login` | M3 | Ubuntu 24.04; non-root `deploy` + SSH keys; UFW 22/80/443 only; Docker Engine + Compose plugin; `docker login ghcr.io` |
| M4-02 | `[M4] Production compose + healthcheck script on VPS` | M4-01 | `docker-compose.prod.yml` (no local mongo; GHCR images; bind `127.0.0.1`); `/home/deploy/healthcheck.sh` |
| M4-03 | `[M4] deploy-staging.yml — build/push GHCR + SSH deploy` | M2, M4-02 | Trigger on push to `main`; build/tag/push api/buyer/admin; SSH pull + compose up; run healthcheck |
| M4-04 | `[M4] Configure VPS/GitHub secrets + Atlas IP allowlist` | M4-03 | All `VPS_*` / `GHCR_TOKEN` secrets; Atlas allowlist for VPS IP; verify no secrets in images |

### M4 acceptance (milestone-level)

- [ ] Merge to `main` triggers deploy workflow
- [ ] Three images on GHCR as `:latest`
- [ ] VPS pulls/restarts without manual steps
- [ ] Internal health check returns 200; non-200 fails the job
- [ ] No secrets in GHCR images
- [ ] Atlas accepts VPS connections

---

## M5 — Domain Mapping + SSL (Staging)

**Milestone labels:** `milestone`, `ssl`, `nginx`, `dns`, `staging`, `priority:high`  
**Depends on:** M4

| ID | Title | Depends on | Scope |
| --- | --- | --- | --- |
| M5-01 | `[M5] DNS A records for api/app/admin staging subdomains` | M4 | A records → VPS IP; TTL 300 during setup |
| M5-02 | `[M5] Host Nginx reverse proxy for three staging hosts` | M5-01 | Install/enable Nginx; site config proxying to 4000/3000/3001; `nginx -t` + reload |
| M5-03 | `[M5] Certbot SSL + auto-renewal for staging domains` | M5-02 | Certbot nginx plugin for three hosts; HTTP→HTTPS; `certbot renew --dry-run` |
| M5-04 | `[M5] CORS, Secure cookies, VITE_API_BASE_URL, un-skip E2E smoke` | M5-03 | Update CORS origins + Secure cookies; rebuild frontends with staging API URL; set `E2E_BASE_URL`; enable smoke test |

### M5 acceptance (milestone-level)

- [ ] HTTPS health + app/admin load with valid certs
- [ ] HTTP redirects to HTTPS
- [ ] No mixed-content warnings; cookies `Secure; SameSite=Strict`
- [ ] Certbot renew dry-run exits 0
- [ ] CORS allows buyer/admin origins; rejects unknown
- [ ] Playwright smoke passes against staging

---

## M6 — Feature Build: Iterative Releases

**Milestone labels:** `milestone`, `feature`, `priority:high`  
**Depends on:** M1 (local), M5 (staging QA)

Each release has one **epic** (tracking parent) and **PR-sized children**.

---

### M6.1 — Authentication (Server + Buyer App)

**Branch:** `feat/auth` · **Labels:** `feature`, `auth`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.1 | Epic | `[M6.1] Authentication (Server + Buyer)` | M1 | Parent tracker for release 6.1 |
| M6.1-01 | Issue | `[M6.1] Auth API — register, verify, login, refresh, logout, Google` | M6.1 | All auth routes + Nodemailer verification email |
| M6.1-02 | Issue | `[M6.1] Auth middleware — authenticate + requireAdmin` | M6.1-01 | JWT verify middleware; admin role gate |
| M6.1-03 | Issue | `[M6.1] Buyer auth UI — login, register, authSlice, interceptor, protected routes` | M6.1-01 | `/login`, `/register`, Google One Tap, Redux auth, Axios 401 refresh retry, protected wrapper |
| M6.1-04 | Issue | `[M6.1] Auth unit/component tests` | M6.1-01, M6.1-02, M6.1-03 | Jest/Supertest auth matrix + Vitest authSlice/LoginForm/interceptor tests |
| M6.1-05 | Issue | `[M6.1] E2E — buyer signup + email verify` | M6.1-03, M5 | Playwright signup → verify → home |

---

### M6.2 — Book Catalog (Server + Buyer App)

**Branch:** `feat/book-catalog` · **Labels:** `feature`, `books`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.2 | Epic | `[M6.2] Book Catalog (Server + Buyer)` | M6.1 | Parent tracker for release 6.2 |
| M6.2-01 | Issue | `[M6.2] Books API — list (search/filter/sort/page) + detail` | M6.2 | `GET /api/books`, `GET /api/books/:id`; Atlas Search; genre/price/sort/pagination; published-only for buyers |
| M6.2-02 | Issue | `[M6.2] Buyer catalog UI — HomePage, BookCard, search, filters, detail + PDF preview` | M6.2-01 | Featured/New/Bestsellers rows; NavBar search; `/search`; filter sidebar + URL params; `/books/:id` + react-pdf preview |
| M6.2-03 | Issue | `[M6.2] Catalog unit/component tests` | M6.2-01, M6.2-02 | API filter tests + BookCard/RTK/URL filter component tests |
| M6.2-04 | Issue | `[M6.2] E2E — search + filter + detail` | M6.2-02, M5 | Playwright search → filter → detail |

---

### M6.3 — Admin Auth + Book Management

**Branch:** `feat/admin-books` · **Labels:** `feature`, `admin`, `books`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.3 | Epic | `[M6.3] Admin Auth + Book Management` | M6.1, M6.2 | Parent tracker for release 6.3 |
| M6.3-01 | Issue | `[M6.3] Admin books API — CRUD, upload URL, status, pdf-lib preview` | M6.3 | POST/PUT/PATCH/DELETE books; Cloudinary cover; R2 presigned PUT; pdf-lib 10-page preview |
| M6.3-02 | Issue | `[M6.3] Admin-app — login, book list, create/edit, publish toggles` | M6.3-01 | Admin login (no Google); `/books`, `/books/new`, `/books/:id/edit`; status toggles |
| M6.3-03 | Issue | `[M6.3] Admin books unit/component tests` | M6.3-01, M6.3-02 | Admin-only API tests + form/list component tests |
| M6.3-04 | Issue | `[M6.3] E2E — admin login + create + publish book` | M6.3-02, M5 | Playwright admin create → publish → visible on storefront |

---

### M6.4 — Cart, Checkout + Razorpay Payments

**Branch:** `feat/payments` · **Labels:** `feature`, `payments`, `cart`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.4 | Epic | `[M6.4] Cart, Checkout + Razorpay` | M6.2 | Parent tracker for release 6.4 |
| M6.4-01 | Issue | `[M6.4] Orders API — create Razorpay order + webhook (HMAC, idempotent)` | M6.4 | `create-razorpay-order` (DB prices); webhook with `express.raw()`; HMAC verify; order create + email; idempotency |
| M6.4-02 | Issue | `[M6.4] Buyer cart/checkout UI — cartSlice, cart page, Razorpay modal` | M6.4-01 | Guest cart in sessionStorage; merge on login; `/cart`, `/checkout`, `/orders/success` |
| M6.4-03 | Issue | `[M6.4] Payments unit/component tests` | M6.4-01, M6.4-02 | Order/webhook/HMAC tests + cartSlice/CartPage tests |

---

### M6.5 — My Library + Secure PDF Download

**Branch:** `feat/library` · **Labels:** `feature`, `download`, `r2`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.5 | Epic | `[M6.5] My Library + Secure PDF Download` | M6.4 | Parent tracker for release 6.5 |
| M6.5-01 | Issue | `[M6.5] Download API — ownership checks, limit, R2 presigned URL` | M6.5 | `GET /orders/my`; download endpoint with auth/ownership/limit/`$inc`; 300s presigned GET |
| M6.5-02 | Issue | `[M6.5] Buyer library UI — grid, download button, limit tooltip` | M6.5-01 | Protected `/library`; remaining downloads; disabled state at limit |
| M6.5-03 | Issue | `[M6.5] Library unit/component tests` | M6.5-01, M6.5-02 | Download limit/ownership tests + MyLibraryPage tests |
| M6.5-04 | Issue | `[M6.5] E2E — purchase + download` | M6.5-02, M6.4, M5 | Playwright cart → checkout → webhook → library → download |

---

### M6.6 — Wishlist, Reviews + Order History

**Branch:** `feat/social` · **Labels:** `feature`, `reviews`, `wishlist`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.6 | Epic | `[M6.6] Wishlist, Reviews + Order History` | M6.2, M6.5 | Parent tracker for release 6.6 |
| M6.6-01 | Issue | `[M6.6] Wishlist + reviews API + rating aggregation` | M6.6 | Wishlist CRUD; review CRUD (purchase-gated, one per user); atomic `averageRating` / `totalReviews` |
| M6.6-02 | Issue | `[M6.6] Buyer UI — wishlist, reviews, order history` | M6.6-01 | Optimistic wishlist heart; reviews on detail; `/account/orders` |
| M6.6-03 | Issue | `[M6.6] Social features unit/component tests` | M6.6-01, M6.6-02 | API + RTL optimistic wishlist / review form tests |

---

### M6.7 — Admin Dashboard: Orders, Users + Analytics

**Branch:** `feat/admin-dashboard` · **Labels:** `feature`, `admin`, `analytics`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.7 | Epic | `[M6.7] Admin Dashboard — Orders, Users + Analytics` | M6.3, M6.4 | Parent tracker for release 6.7 |
| M6.7-01 | Issue | `[M6.7] Admin orders/users/analytics API` | M6.7 | Orders list/detail; users list; block/unblock; user orders; revenue aggregations |
| M6.7-02 | Issue | `[M6.7] Admin-app dashboard, orders, users, analytics pages` | M6.7-01 | KPI cards + Recharts; `/orders`, `/users`, `/analytics` |
| M6.7-03 | Issue | `[M6.7] Admin dashboard unit/component tests` | M6.7-01, M6.7-02 | Admin API authz + KPI/chart render tests |

---

### M6.8 — Hardening + Production Readiness

**Branch:** `feat/hardening` · **Labels:** `feature`, `security`, `performance`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.8 | Epic | `[M6.8] Hardening + Production Readiness` | M6.1–M6.7 | Parent tracker for release 6.8 |
| M6.8-01 | Issue | `[M6.8] Security middleware — rate limit, helmet, sanitize, Zod gaps` | M6.8 | express-rate-limit; helmet; mongo-sanitize; remaining Zod validation |
| M6.8-02 | Issue | `[M6.8] UX polish — email templates, error boundaries, skeletons, theme, 404` | M6.8 | HTML email templates; React error boundaries; DaisyUI skeletons; light/dark toggle; 404 pages |
| M6.8-03 | Issue | `[M6.8] A11y + Lighthouse baseline (≥90 Perf/A11y)` | M6.8-02 | Keyboard nav + aria-labels; Lighthouse CI ≥ 90 Performance and Accessibility |

---

### M6.9 — E2E Test Suite Completion

**Branch:** `feat/e2e-complete` · **Labels:** `testing`, `e2e`, `playwright`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.9 | Epic | `[M6.9] E2E Test Suite Completion` | M6.1–M6.8, M5 | Parent tracker for release 6.9 |
| M6.9-01 | Issue | `[M6.9] Buyer E2E flows (signup, Google, search, purchase, download, wishlist, reviews, orders, tokens)` | M6.9 | Implement buyer Playwright specs from SRS 13.4 |
| M6.9-02 | Issue | `[M6.9] Admin E2E flows (books, orders, block user)` | M6.9 | `admin-book`, `admin-orders`, `admin-block` specs |
| M6.9-03 | Issue | `[M6.9] E2E CI hardening — <10 min, zero flakes, HTML artifact` | M6.9-01, M6.9-02 | All browsers green; runtime &lt; 10 min; retry count 0; HTML artifact always |

---

### M6.10 — Production Cutover

**Branch:** `feat/production` · **Labels:** `deployment`, `production`

| ID | Type | Title | Depends on | Scope |
| --- | --- | --- | --- | --- |
| M6.10 | Epic | `[M6.10] Production Cutover` | M6.9, M5 | Parent tracker for release 6.10 |
| M6.10-01 | Issue | `[M6.10] Prod infra — Atlas tier, R2 CORS, Razorpay live, Nginx + SSL` | M6.10 | Atlas upgrade + IP allowlist; R2 CORS; Razorpay live keys + webhook; prod Nginx + Certbot |
| M6.10-02 | Issue | `[M6.10] Prod secrets audit + smoke purchase/download` | M6.10-01 | Confirm no test keys in prod `.env`; real register → purchase → download |
| M6.10-03 | Issue | `[M6.10] Tag v1.0.0 + confirm E2E against production` | M6.10-02 | Full E2E vs prod URL; `git tag v1.0.0` + push |

---

## GitHub sync

Created via `scripts/create-github-backlog.ps1` on August 5, 2026:

- **6 milestones** (M1–M6)
- **69 issues** (#1–#69), including 10 epics with child task lists
- Backlog ID → issue number map: [`github-issue-map.json`](./github-issue-map.json)

---

*End of Issues Backlog — v1.0.0*  
*Derived from MILESTONES.md · August 5, 2026*
