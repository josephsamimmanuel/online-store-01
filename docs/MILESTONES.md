# Product Development Milestones

## PDF Digital Bookstore — Build & Deployment Roadmap

| Field | Detail |
| --- | --- |
| Project | PDF Digital Bookstore |
| Stack | MERN (Express 5 · React 19 · MongoDB 8 · Node 24) |
| Version | 1.0.0 |
| Date | August 3, 2026 |
| Hosting Target | CloudClusters VPS (Docker) + MongoDB Atlas + Cloudflare R2 |

---

## Dependency Order

```
M1 (Monorepo + Test Suite)
  └── M2 (GitHub Actions CI)
        └── M3 (Docker + Compose)
              └── M4 (VPS Staging Deploy)
                    └── M5 (Domain + SSL)

M6 (Feature Releases) — branches off M1, merges to main after M4+M5 are live
```

M6 feature branches can be developed locally at any point after M1. They are deployed to staging only after M4 and M5 are confirmed green.

---

## Milestone Index

| # | Title | Depends On |
| --- | --- | --- |
| M1 | Monorepo Foundation + Test Suite Setup | — |
| M2 | GitHub Actions CI Pipeline | M1 |
| M3 | Docker Containerisation + Local Compose | M1 |
| M4 | CloudClusters VPS Staging Deployment | M2, M3 |
| M5 | Domain Mapping + SSL (Staging) | M4 |
| M6 | Feature Build — Iterative Releases | M1, M5 |

---

---

## M1 — Monorepo Foundation + Test Suite Setup

**Type:** Infrastructure / Setup
**Labels:** `milestone`, `setup`, `testing`, `priority:critical`
**Blocks:** M2, M3, M6

### Context

The entire project is a TypeScript monorepo with four packages living under one Git repository. Before any feature work starts, every package must scaffold, compile, and have its test runner wired up with at least a passing placeholder test. This milestone is the single prerequisite for everything else — getting it wrong here multiplies cost across every future milestone.

The monorepo uses native npm workspaces (no Turborepo or Nx in scope for v1). TypeScript is configured end-to-end with path aliases so `@shared/types` and `@shared/schemas` resolve across all packages at both compile-time and test-time.

### Scope

#### 1. Root workspace

- `package.json` with `"workspaces": ["server", "buyer-app", "admin-app", "shared", "tests/e2e"]`
- Root-level scripts: `test`, `test:server`, `test:buyer`, `test:admin`, `test:e2e`, `build`
- `.nvmrc` / `.node-version` pinned to `24.19.0`
- `.gitignore`, `.editorconfig`, `.prettierrc`
- `tsconfig.base.json` with strict mode and path alias roots

#### 2. `shared` package

- `shared/types/` — `Book.ts`, `Order.ts`, `User.ts`, `Review.ts` (TypeScript interfaces matching the DB schema)
- `shared/schemas/` — Zod schemas for all four models; exported as named exports
- `shared/package.json` with `"main": "src/index.ts"` (consumed via workspace symlink)
- No test runner needed here; types are tested implicitly by the consuming packages

#### 3. `server` package

- Express 5 app skeleton: `src/app.ts` (Express instance, middleware mount) + `src/server.ts` (listen)
- `GET /health` route returning `{ status: "ok", timestamp: ISO8601 }`
- `dotenv` + Zod env validation (`src/config/env.ts`) — server refuses to start if any required env var is missing
- Mongoose connection utility (`src/config/db.ts`)
- Jest 30 config (`jest.config.ts`):
  - `ts-jest` transformer
  - `testEnvironment: "node"`
  - `moduleNameMapper` for `@shared/*` path alias
  - `coverageThreshold`: statements ≥ 80%, branches ≥ 75%
- `src/tests/setup.ts` — starts/stops `mongodb-memory-server` before/after all tests
- One passing unit test: `src/tests/unit/health.test.ts` — asserts `/health` returns 200

#### 4. `buyer-app` package

- Vite 6 + React 19 scaffold
- React Router 7 with a root `<App />` containing a single `/` route rendering a placeholder `<HomePage />`
- Redux Toolkit store wired up; one empty `authSlice`
- RTK Query `booksApi` skeleton (one endpoint stub: `getBooks`)
- Tailwind 4 + DaisyUI 5 installed and configured
- Vitest 4 config inside `vite.config.ts`:
  - `environment: "jsdom"`
  - `setupFiles: ["src/tests/setup.ts"]`
  - `coverage.provider: "v8"`, thresholds matching server
- `src/tests/setup.ts` — imports `@testing-library/jest-dom` matchers; starts MSW server
- MSW handler file: `src/tests/mocks/handlers.ts` (empty array for now)
- One passing component test: `src/tests/unit/App.test.tsx` — renders without crashing

#### 5. `admin-app` package

- Identical scaffold to `buyer-app` with its own RTK store and `adminBooksApi` stub
- One passing component test: `src/tests/unit/App.test.tsx`

#### 6. `tests/e2e` package

- Playwright 1.62.1 config (`playwright.config.ts`):
  - `projects`: Chromium, Firefox, WebKit
  - `baseURL` from env (`E2E_BASE_URL`, default `http://localhost:5173`)
  - `reporter`: `html`
- One placeholder test: `tests/e2e/flows/smoke.spec.ts` — navigates to `baseURL` and asserts the page title is not empty (skipped in CI until M5)

### Acceptance Criteria

- [ ] `npm run build` succeeds for all packages from the root with zero TypeScript errors
- [ ] `npm run test:server` passes; Jest coverage report generates
- [ ] `npm run test:buyer` passes; Vitest coverage report generates
- [ ] `npm run test:admin` passes; Vitest coverage report generates
- [ ] `GET /health` returns `200 { status: "ok" }` when the server is started locally
- [ ] `@shared/types` and `@shared/schemas` resolve correctly in server, buyer-app, and admin-app (no `Cannot find module` errors)
- [ ] No `any` TypeScript errors; strict mode enforced in all packages

### Test Criteria

| Test | Location | Tool | Expected |
| --- | --- | --- | --- |
| `GET /health` returns 200 | `server/src/tests/unit/health.test.ts` | Jest + Supertest | `{ status: "ok" }` with ISO timestamp |
| Env validation rejects missing vars | `server/src/tests/unit/env.test.ts` | Jest | Process exits / throws on missing `MONGODB_URI` |
| App renders without crash | `buyer-app/src/tests/unit/App.test.tsx` | Vitest + RTL | No thrown errors; document body is non-empty |
| App renders without crash | `admin-app/src/tests/unit/App.test.tsx` | Vitest + RTL | No thrown errors; document body is non-empty |
| Shared Zod schema validates | `server/src/tests/unit/schemas.test.ts` | Jest | `bookSchema.parse(validBook)` passes; `bookSchema.parse({})` throws |

---

---

## M2 — GitHub Actions CI Pipeline

**Type:** Infrastructure / CI
**Labels:** `milestone`, `ci`, `github-actions`, `priority:critical`
**Depends On:** M1
**Blocks:** M4

### Context

Every code change must be automatically validated. Two workflows cover two triggers: a fast feedback loop on every push, and a comprehensive gate on every pull request to `main`. The CI pipeline is the single source of truth for "this code is healthy" — merges to `main` are blocked if any job fails.

Secrets (API keys, VPS credentials) are never committed; they are injected as GitHub Actions secrets and mapped to environment variables inside workflow steps.

### Scope

#### Workflow 1: `test.yml` — runs on every push to any branch

```
Trigger: push (all branches)

Jobs:
  test-server:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup Node 24
      - npm ci (workspace install)
      - npm run test:server -- --coverage
      - upload coverage report as artifact

  test-buyer:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup Node 24
      - npm ci
      - npm run test:buyer -- --coverage
      - upload coverage report as artifact

  test-admin:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup Node 24
      - npm ci
      - npm run test:admin -- --coverage
      - upload coverage report as artifact
```

#### Workflow 2: `pr.yml` — runs on every PR to `main`

```
Trigger: pull_request (target: main)

Jobs:
  test-all: (same 3 jobs as test.yml, run in parallel)

  e2e:
    needs: [test-all]
    runs-on: ubuntu-latest
    steps:
      - checkout
      - setup Node 24
      - npm ci
      - install Playwright browsers (chromium, firefox, webkit)
      - start server (background) using test env vars
      - start buyer-app dev server (background)
      - wait for servers to be ready (curl retry loop)
      - npm run test:e2e
      - upload Playwright HTML report as artifact (always, even on failure)
```

#### Branch Protection Rule (configured in GitHub repo settings, documented here)

- Target branch: `main`
- Required status checks: `test-server`, `test-buyer`, `test-admin`, `e2e`
- Require branches to be up to date before merging
- Do not allow force-push to `main`

#### GitHub Actions Secrets to configure

| Secret Name | Used In | Description |
| --- | --- | --- |
| `MONGODB_TEST_URI` | `test-server` job | `mongodb-memory-server` handles this; URI injected for integration tests |
| `JWT_ACCESS_SECRET` | `test-server` | Test-only signing secret |
| `JWT_REFRESH_SECRET` | `test-server` | Test-only signing secret |
| `VITE_API_BASE_URL` | `test-buyer`, `test-admin`, `e2e` | Points to the local test server |
| `E2E_BASE_URL` | `e2e` | Points to the local Vite dev server |

#### `.env.example` files

One `.env.example` per package (`server/.env.example`, `buyer-app/.env.example`, `admin-app/.env.example`) listing every required variable with placeholder values. Committed to the repo. Never contains real secrets.

### Acceptance Criteria

- [ ] Pushing a branch with a passing test suite shows all CI jobs green
- [ ] Introducing a deliberately failing test turns the relevant CI job red
- [ ] Opening a PR to `main` with a failing job blocks the merge button
- [ ] Playwright HTML report is available as a downloadable artifact on every PR run
- [ ] Coverage artifacts are uploaded for all three packages on every push
- [ ] No secrets or real credentials appear in any committed file

### Test Criteria

| Scenario | Expected CI Result |
| --- | --- |
| All tests pass on push | All jobs green; artifacts uploaded |
| One unit test broken in `server` | `test-server` job fails; `test-buyer` and `test-admin` still run independently |
| One component test broken in `buyer-app` | `test-buyer` fails; `e2e` job in PR workflow is skipped (depends on `test-all`) |
| E2E test fails on PR | `e2e` job fails; merge blocked; HTML report still uploaded |
| PR to `main` with all green | Merge button enabled; no required checks pending |

---

---

## M3 — Docker Containerisation + Local Compose

**Type:** Infrastructure / Docker
**Labels:** `milestone`, `docker`, `devops`, `priority:high`
**Depends On:** M1
**Blocks:** M4

### Context

The entire stack must run inside Docker containers so it can be shipped identically to any environment — local development, CI, and the CloudClusters VPS. Each of the three apps gets its own `Dockerfile`. A `docker-compose.yml` at the monorepo root orchestrates all containers together with correct networking and environment injection.

The goal for this milestone is: `docker compose up --build` boots everything; the buyer app is reachable at `http://localhost:3000` and can communicate with the API at `http://localhost:4000`.

### Scope

#### `server/Dockerfile` (multi-stage)

```dockerfile
# Stage 1: build
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY server/package*.json ./server/
COPY shared/package*.json ./shared/
RUN npm ci --workspace=server --workspace=shared
COPY shared ./shared
COPY server ./server
RUN npm run build --workspace=server   # tsc output to /app/server/dist

# Stage 2: production
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

Key points:
- `shared` is copied into the builder so the build can resolve `@shared/*` aliases
- Production image contains only compiled JS — no TypeScript, no source maps, no devDependencies
- Image is pinned to `node:24-alpine` for minimal footprint

#### `buyer-app/Dockerfile` (multi-stage)

```dockerfile
# Stage 1: build
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY buyer-app/package*.json ./buyer-app/
COPY shared/package*.json ./shared/
RUN npm ci --workspace=buyer-app --workspace=shared
COPY shared ./shared
COPY buyer-app ./buyer-app
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build --workspace=buyer-app   # output to /app/buyer-app/dist

# Stage 2: serve with Nginx
FROM nginx:alpine AS production
COPY --from=builder /app/buyer-app/dist /usr/share/nginx/html
COPY buyer-app/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

#### `admin-app/Dockerfile` — identical pattern to `buyer-app/Dockerfile`

#### `buyer-app/nginx.conf` (and same for admin-app)

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;   # SPA fallback
    }

    location /api/ {
        # In production, handled by the host Nginx proxy.
        # In local compose, this block is not needed — apps call API directly.
        return 404;
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json;
}
```

#### `docker-compose.yml` (monorepo root)

```yaml
services:
  mongo:
    image: mongo:8.0
    restart: unless-stopped
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"

  api:
    build:
      context: .
      dockerfile: server/Dockerfile
    restart: unless-stopped
    env_file: server/.env
    ports:
      - "4000:4000"
    depends_on:
      - mongo

  buyer:
    build:
      context: .
      dockerfile: buyer-app/Dockerfile
      args:
        VITE_API_BASE_URL: http://localhost:4000
    restart: unless-stopped
    ports:
      - "3000:80"
    depends_on:
      - api

  admin:
    build:
      context: .
      dockerfile: admin-app/Dockerfile
      args:
        VITE_API_BASE_URL: http://localhost:4000
    restart: unless-stopped
    ports:
      - "3001:80"
    depends_on:
      - api

volumes:
  mongo_data:
```

#### `.dockerignore` (one per package + one at root)

Each `.dockerignore` excludes: `node_modules`, `dist`, `.env`, `*.log`, `coverage`, `.git`

#### CI integration (update to M2 workflows)

Add a `docker-build` job to `test.yml`:
```yaml
docker-build:
  runs-on: ubuntu-latest
  steps:
    - checkout
    - docker compose build
    - docker compose up -d
    - curl --retry 10 --retry-delay 3 http://localhost:4000/health
    - docker compose down
```
This ensures every push confirms the Docker build does not regress.

### Acceptance Criteria

- [ ] `docker compose up --build` completes without errors
- [ ] `GET http://localhost:4000/health` returns `200 { status: "ok" }`
- [ ] `http://localhost:3000` loads the buyer app in a browser
- [ ] `http://localhost:3001` loads the admin app in a browser
- [ ] Buyer app can reach the API (no CORS errors in the browser console)
- [ ] Stopping one container and restarting it does not corrupt state (mongo volume persists)
- [ ] Production images contain no `.env` files, no TypeScript source, no devDependencies
- [ ] CI `docker-build` job passes on every push

### Test Criteria

| Scenario | Expected Result |
| --- | --- |
| `docker compose up --build` from clean state | All 4 containers start; no exit codes on `docker compose ps` |
| `curl http://localhost:4000/health` | `{"status":"ok"}` |
| Browser opens `http://localhost:3000` | Buyer app renders; no console errors |
| Browser opens `http://localhost:3001` | Admin app renders; no console errors |
| `docker compose down -v && docker compose up --build` | Full rebuild succeeds; mongo data cleared (expected) |
| Missing `server/.env` | `api` container fails with a clear startup error (not a silent crash) |

---

---

## M4 — CloudClusters VPS Staging Deployment

**Type:** Infrastructure / Deployment
**Labels:** `milestone`, `deployment`, `vps`, `staging`, `priority:high`
**Depends On:** M2, M3
**Blocks:** M5

### Context

The Dockerized stack is deployed to a CloudClusters VPS running Ubuntu. GitHub Actions automates every deployment: on merge to `main`, images are built, pushed to GitHub Container Registry (GHCR), and the VPS pulls and restarts the containers. The VPS runs no local MongoDB — it connects to MongoDB Atlas. All secrets live in a `.env` file on the VPS, never in the images or the repository.

### Scope

#### VPS provisioning checklist

- [ ] Ubuntu 24.04 LTS server on CloudClusters
- [ ] Non-root `deploy` user with SSH key authentication
- [ ] Firewall (UFW):
  - Allow: SSH (22), HTTP (80), HTTPS (443)
  - Deny: everything else (including 4000, 3000, 3001 — internal only)
- [ ] Docker Engine installed (`docker.io` + `docker compose` plugin)
- [ ] Login to GHCR on the VPS: `docker login ghcr.io` with a GitHub PAT

#### Production `docker-compose.prod.yml` (on VPS, not committed with secrets)

Differences from local compose:
- `mongo` service removed — replaced by `MONGODB_URI` pointing to Atlas
- Images pulled from GHCR instead of built locally:
  ```yaml
  api:
    image: ghcr.io/<org>/bookstore-api:latest
  buyer:
    image: ghcr.io/<org>/bookstore-buyer:latest
  admin:
    image: ghcr.io/<org>/bookstore-admin:latest
  ```
- All containers bind to `127.0.0.1` only (Nginx on the host handles public-facing traffic in M5)
- `restart: always`

#### GitHub Actions workflow: `deploy-staging.yml`

```
Trigger: push to main (after test.yml passes)

Jobs:
  build-and-push:
    runs-on: ubuntu-latest
    steps:
      - checkout
      - login to GHCR (using GHCR_TOKEN secret)
      - docker build + tag + push api image to ghcr.io
      - docker build + tag + push buyer image to ghcr.io
      - docker build + tag + push admin image to ghcr.io

  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - SSH into VPS (using VPS_HOST, VPS_USER, VPS_SSH_KEY secrets)
      - docker pull all three images
      - docker compose -f docker-compose.prod.yml up -d --remove-orphans
      - curl http://localhost:4000/health (internal check from VPS)
      - echo "Deploy complete"
```

#### GitHub Actions Secrets to add

| Secret | Description |
| --- | --- |
| `GHCR_TOKEN` | GitHub PAT with `write:packages` scope |
| `VPS_HOST` | CloudClusters VPS IP or hostname |
| `VPS_USER` | `deploy` (the non-root user) |
| `VPS_SSH_KEY` | Private SSH key for the `deploy` user |
| `VPS_MONGODB_URI` | MongoDB Atlas connection string |
| `VPS_JWT_ACCESS_SECRET` | Production JWT secret |
| `VPS_JWT_REFRESH_SECRET` | Production JWT refresh secret |
| `VPS_RAZORPAY_KEY_ID` | Razorpay key ID |
| `VPS_RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `VPS_RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook HMAC secret |
| `VPS_R2_ACCESS_KEY_ID` | Cloudflare R2 access key |
| `VPS_R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key |
| `VPS_R2_BUCKET_NAME` | R2 bucket name |
| `VPS_R2_ENDPOINT` | R2 endpoint URL |
| `VPS_CLOUDINARY_*` | Cloudinary cloud name, API key, secret |
| `VPS_SMTP_*` | SMTP credentials |

#### Deployment health check script (on VPS)

`/home/deploy/healthcheck.sh`:
```bash
#!/bin/bash
response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/health)
if [ "$response" != "200" ]; then
  echo "Health check failed with status $response"
  exit 1
fi
echo "Health check passed"
```
Called as the final step of the `deploy` job via SSH. If it exits non-zero, the GitHub Actions job fails and the deploy is marked broken.

### Acceptance Criteria

- [ ] Merging a PR to `main` triggers the `deploy-staging.yml` workflow automatically
- [ ] All three Docker images are pushed to GHCR and tagged `:latest`
- [ ] VPS pulls the new images and restarts containers without manual intervention
- [ ] `GET http://<VPS_IP>:4000/health` returns 200 from within the VPS (internal check)
- [ ] GitHub Actions deploy job fails and alerts if the health check returns non-200
- [ ] No secrets, `.env` files, or credentials appear in GHCR images (verify with `docker inspect`)
- [ ] MongoDB Atlas accepts connections from the VPS IP (Atlas IP allowlist updated)

### Test Criteria

| Scenario | Expected Result |
| --- | --- |
| Merge to `main` with passing tests | `deploy-staging.yml` triggers; all jobs complete green |
| API health check inside VPS | `{"status":"ok"}` from `curl localhost:4000/health` |
| Bad `MONGODB_URI` secret on VPS | `api` container fails to start; deploy job exits non-zero; alert fires |
| Re-deploy with no code changes | Idempotent — containers restart cleanly; no data loss |
| `docker images` on VPS after deploy | All three bookstore images present; tagged `:latest` |

---

---

## M5 — Domain Mapping + SSL (Staging)

**Type:** Infrastructure / Networking
**Labels:** `milestone`, `ssl`, `nginx`, `dns`, `staging`, `priority:high`
**Depends On:** M4
**Blocks:** M6 (integration QA)

### Context

The staging server must be reachable over HTTPS at real domain names before feature QA can begin. This milestone sets up Nginx on the VPS host (not inside Docker) as the public-facing reverse proxy, maps three subdomains to the correct containers, and provisions Let's Encrypt certificates with automatic renewal.

After this milestone, the three staging URLs are:
- `https://api.staging.<yourdomain>.com` → Express API (container port 4000)
- `https://app.staging.<yourdomain>.com` → Buyer App (container port 3000 internal Nginx)
- `https://admin.staging.<yourdomain>.com` → Admin App (container port 3001 internal Nginx)

### Scope

#### DNS Configuration

Add three A records at your DNS provider:

| Subdomain | Type | Value |
| --- | --- | --- |
| `api.staging` | A | `<VPS IP>` |
| `app.staging` | A | `<VPS IP>` |
| `admin.staging` | A | `<VPS IP>` |

TTL: 300 seconds during setup; raise to 3600 after confirmed working.

#### Host Nginx Installation (on VPS)

```bash
sudo apt install nginx -y
sudo systemctl enable nginx
```

#### Nginx config: `/etc/nginx/sites-available/bookstore-staging`

```nginx
# API
server {
    listen 80;
    server_name api.staging.<yourdomain>.com;
    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Buyer App
server {
    listen 80;
    server_name app.staging.<yourdomain>.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }
}

# Admin App
server {
    listen 80;
    server_name admin.staging.<yourdomain>.com;
    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
    }
}
```

Enable and test:
```bash
sudo ln -s /etc/nginx/sites-available/bookstore-staging /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Certbot + Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx \
  -d api.staging.<yourdomain>.com \
  -d app.staging.<yourdomain>.com \
  -d admin.staging.<yourdomain>.com \
  --non-interactive \
  --agree-tos \
  --email <your-email>
```

Certbot auto-patches the Nginx config to add HTTPS server blocks and redirect HTTP → HTTPS.

Auto-renewal verification:
```bash
sudo certbot renew --dry-run
```
Renewal is handled by the certbot systemd timer (`certbot.timer`) installed automatically.

#### Express CORS update

`server/.env` on VPS — update allowed origins:
```
BUYER_APP_URL=https://app.staging.<yourdomain>.com
ADMIN_APP_URL=https://admin.staging.<yourdomain>.com
```

CORS middleware in `src/app.ts`:
```typescript
app.use(cors({
  origin: [process.env.BUYER_APP_URL, process.env.ADMIN_APP_URL],
  credentials: true,   // required for httpOnly cookie on refresh token
}));
```

#### Cookie security

With HTTPS live, refresh token cookie attributes must be:
```typescript
res.cookie('refreshToken', token, {
  httpOnly: true,
  secure: true,           // requires HTTPS
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
```

#### Frontend environment update

Rebuild and redeploy buyer-app and admin-app with updated `VITE_API_BASE_URL`:
```
VITE_API_BASE_URL=https://api.staging.<yourdomain>.com
```
This is injected as a build-time `ARG` in the Dockerfile — update the GitHub Actions secrets.

#### Playwright E2E config update

`playwright.config.ts` — update `baseURL` to the staging buyer app:
```
E2E_BASE_URL=https://app.staging.<yourdomain>.com
```
The smoke test placeholder from M1 can now be un-skipped and run against staging.

### Acceptance Criteria

- [ ] `https://api.staging.<yourdomain>.com/health` returns `200 { status: "ok" }` from a browser
- [ ] `https://app.staging.<yourdomain>.com` loads the buyer app; browser shows padlock (valid cert)
- [ ] `https://admin.staging.<yourdomain>.com` loads the admin app; browser shows padlock
- [ ] `http://` (plain HTTP) to any subdomain redirects to `https://` (301)
- [ ] No mixed-content browser console warnings on any page
- [ ] Cookies are set with `Secure; SameSite=Strict` (verify in DevTools → Application → Cookies)
- [ ] `sudo certbot renew --dry-run` exits 0
- [ ] CORS: API accepts requests from the buyer-app origin; rejects unknown origins with 403

### Test Criteria

| Scenario | Expected Result |
| --- | --- |
| `curl -I https://api.staging.<yourdomain>.com/health` | `HTTP/2 200`, `content-type: application/json` |
| `curl -I http://app.staging.<yourdomain>.com` | `HTTP/1.1 301 Moved Permanently`, `Location: https://...` |
| SSL Labs test (`ssllabs.com/ssltest`) | Grade A or A+ |
| Request from unknown origin to API | `HTTP 403` (CORS blocked) |
| Certbot timer status | `sudo systemctl status certbot.timer` shows active/running |
| Playwright smoke test against staging URL | Navigates to `baseURL`; page title assertion passes |

---

---

## M6 — Feature Build: Iterative Releases

**Type:** Product / Feature Development
**Labels:** `milestone`, `feature`, `priority:high`
**Depends On:** M1 (local dev), M5 (staging QA)

### Context

Features are built in small, independently deployable slices. Each release below maps to one GitHub Pull Request with its own feature branch. Every PR must pass the full CI pipeline (M2) before it can merge to `main`. Merging to `main` automatically deploys to staging (M4), where manual QA and Playwright E2E tests confirm the slice is working end-to-end.

The order below is chosen to build upward from the most foundational concerns (auth, data model) toward the most complex (payments, delivery, analytics). Each release is self-contained enough to demo and test independently.

---

### Release 6.1 — Authentication (Server + Buyer App)

**Branch:** `feat/auth`
**Labels:** `feature`, `auth`

#### Server scope
- `POST /api/auth/register` — create user, hash password, send verification email via Nodemailer
- `GET /api/auth/verify-email/:token` — mark `isVerified: true`
- `POST /api/auth/login` — validate credentials, issue access token (body) + refresh token (httpOnly cookie)
- `POST /api/auth/google` — verify Google credential JWT, create or find user
- `POST /api/auth/refresh` — rotate refresh token, issue new access token
- `POST /api/auth/logout` — clear refresh token cookie + invalidate hash in DB
- `authenticate` middleware — verifies access token on every protected route
- `requireAdmin` middleware — checks `req.user.role === 'admin'`

#### Buyer-app scope
- `/login` page — email/password form + Google One Tap integration
- `/register` page — signup form with inline Zod validation
- `authSlice` — stores `{ accessToken, user }` in Redux
- Axios instance with interceptor — auto-calls `/refresh` on 401, retries original request
- Protected route wrapper — redirects unauthenticated users to `/login`

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `POST /register` with valid data | Jest + Supertest | `201`; user in DB; verification email queued |
| `POST /register` with duplicate email | Jest + Supertest | `409 Conflict` |
| `POST /login` with valid credentials | Jest + Supertest | `200`; access token in body; `Set-Cookie` refresh token |
| `POST /login` with wrong password | Jest + Supertest | `401`; generic error message (no "wrong password" hint) |
| `POST /refresh` with valid cookie | Jest + Supertest | `200`; new access token; rotated cookie |
| `POST /refresh` with tampered cookie | Jest + Supertest | `401` |
| `authenticate` middleware — no token | Jest + Supertest | `401` |
| `requireAdmin` — buyer role | Jest + Supertest | `403` |
| `authSlice` sets token on login | Vitest | Redux state has `accessToken` |
| `authSlice` clears on logout | Vitest | Redux state is `{ accessToken: null, user: null }` |
| `LoginForm` — invalid email | Vitest + RTL | Inline error shown; no API call made |
| `LoginForm` — valid submit | Vitest + RTL + MSW | API called; user redirected |
| Axios interceptor retries after 401 | Vitest + MSW | First call gets 401; interceptor refreshes; retry succeeds |
| E2E: Buyer signup + verify email | Playwright | Registration form → email link → verified → home |

---

### Release 6.2 — Book Catalog (Server + Buyer App)

**Branch:** `feat/book-catalog`
**Labels:** `feature`, `books`

#### Server scope
- `GET /api/books` — list published books with full-text search (MongoDB Atlas Search), genre filter (multi-value), price range filter, sort options, pagination (`page`, `limit`)
- `GET /api/books/:id` — single book detail including `averageRating` and `totalReviews`

#### Buyer-app scope
- `<HomePage />` — Featured, New Releases, Bestsellers sections (horizontal scroll rows)
- `<BookCard />` — cover image, title, author, price, star rating
- Search bar in `<NavBar />` — triggers RTK Query `getBooks` with `q` param
- `/search` results page — renders filtered `<BookCard />` grid
- Filter sidebar — genre multi-select, price slider, sort dropdown; all params reflected in URL query string
- `/books/:id` detail page — cover, description, genre tags, `react-pdf` preview (first 10 pages), reviews section

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `GET /api/books` — no params | Jest + Supertest | Returns paginated array of published books only |
| `GET /api/books?q=typescript` | Jest + Supertest | Returns books matching "typescript" in title/author/description |
| `GET /api/books?genre=fiction&minPrice=100` | Jest + Supertest | Returns filtered results |
| `GET /api/books/:id` — published book | Jest + Supertest | `200`; full book detail |
| `GET /api/books/:id` — draft book | Jest + Supertest | `404` (not exposed to buyers) |
| `<BookCard />` renders correctly | Vitest + RTL | Cover, title, price rendered; no console errors |
| `<BookCard />` shows wishlist icon | Vitest + RTL | Heart icon present; toggles on click (mocked) |
| RTK `getBooksQuery` loading state | Vitest + RTL | Skeleton shown during load; cards shown after |
| RTK `getBooksQuery` error state | Vitest + RTL | Error message rendered when MSW returns 500 |
| Filters update URL params | Vitest + RTL | Selecting genre updates `?genre=` in URL |
| E2E: Search + filter | Playwright | Type in search bar → results page → filter by genre → detail page opens |

---

### Release 6.3 — Admin Auth + Book Management

**Branch:** `feat/admin-books`
**Labels:** `feature`, `admin`, `books`

#### Server scope
- `POST /api/books` — create book (admin only); cover image upload to Cloudinary; return `r2Key` for PDF
- `GET /api/books/:id/upload-url` — generate R2 presigned PUT URL (admin only, expires 900s)
- `PUT /api/books/:id` — update book fields; optionally replace cover or PDF
- `PATCH /api/books/:id/status` — toggle `draft` / `published` / `archived`
- `DELETE /api/books/:id` — soft-delete (set to `archived`)
- `pdf-lib` service — extract first 10 pages; save preview PDF to R2 under `previewR2Key`

#### Admin-app scope
- `/login` — email/password only (no Google One Tap)
- `/dashboard` — placeholder with navigation
- `/books` — paginated list of all books (all statuses); status badge per row
- `/books/new` — multi-step form: text fields → cover image upload → PDF upload (direct to R2 via presigned URL) → submit
- `/books/:id/edit` — same form pre-populated
- Publish / unpublish / archive toggle inline in the book list

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `POST /api/books` — admin token | Jest + Supertest | `201`; book created in DB with `status: draft` |
| `POST /api/books` — buyer token | Jest + Supertest | `403` |
| `GET /api/books/:id/upload-url` | Jest + Supertest | `200`; returns `uploadUrl` and `r2Key`; URL expires in 900s |
| `PATCH /api/books/:id/status` — publish | Jest + Supertest | Book status becomes `published`; visible in `GET /api/books` |
| `DELETE /api/books/:id` | Jest + Supertest | Book status becomes `archived`; not returned in buyer listing |
| `pdf-lib` preview service | Jest (unit) | Given a valid PDF buffer, outputs a PDF with ≤ 10 pages |
| Admin book list page renders | Vitest + RTL | Table with book rows, status badges, action buttons |
| Book create form — validation | Vitest + RTL | Required fields show inline errors on empty submit |
| E2E: Admin login + publish book | Playwright | Admin logs in → creates book → publishes → book visible on buyer storefront |

---

### Release 6.4 — Cart, Checkout + Razorpay Payments

**Branch:** `feat/payments`
**Labels:** `feature`, `payments`, `cart`

#### Server scope
- `POST /api/orders/create-razorpay-order` — validate book IDs, compute total from DB prices, create Razorpay Order, return `{ razorpayOrderId, amount, currency, keyId }`
- `POST /api/webhooks/razorpay` — verify HMAC-SHA256 signature; on `payment.captured` event: create `Order` document with `status: paid`; send confirmation email
- Webhook route uses `express.raw()` middleware — **not** `express.json()`

#### Buyer-app scope
- Cart — Redux slice: add/remove items; guest cart persisted to `sessionStorage`; merged with user cart on login
- `/cart` page — item list, total, Checkout button
- `/checkout` — calls `/api/orders/create-razorpay-order`; opens Razorpay modal
- Order success redirect to `/orders/success` (cosmetic only; fulfillment via webhook)

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `POST /create-razorpay-order` — valid books | Jest + Supertest | `200`; `razorpayOrderId` present; amount matches DB prices |
| `POST /create-razorpay-order` — price tampered by client | Jest + Supertest | `200`; amount uses DB price regardless |
| `POST /create-razorpay-order` — unauthenticated | Jest + Supertest | `401` |
| Webhook — valid HMAC signature | Jest + Supertest | `200`; order created in DB with `status: paid` |
| Webhook — invalid HMAC signature | Jest + Supertest | `400`; no order created |
| Webhook — duplicate event (idempotency) | Jest + Supertest | `200`; second event does not create duplicate order |
| `cartSlice` — add item | Vitest | Item appears in cart state; total updates |
| `cartSlice` — remove item | Vitest | Item removed; total recalculates |
| `cartSlice` — already-purchased book blocked | Vitest | `addToCart` action is a no-op for owned books |
| `<CartPage />` renders items and total | Vitest + RTL | Each item row and grand total visible |
| HMAC verifier utility | Jest (unit) | Correct signature passes; tampered payload fails |

---

### Release 6.5 — My Library + Secure PDF Download

**Branch:** `feat/library`
**Labels:** `feature`, `download`, `r2`

#### Server scope
- `GET /api/orders/my` — return authenticated user's orders with book details
- `GET /api/orders/:orderId/download/:bookId`:
  1. Verify user is authenticated
  2. Verify order belongs to user
  3. Verify `bookId` is in order
  4. Verify `downloadCount < downloadLimit` (default 5)
  5. Generate R2 presigned GET URL (`expiresIn: 300`)
  6. Atomically increment `downloadCount` (`$inc`)
  7. Return `{ downloadUrl }`

#### Buyer-app scope
- `/library` page (protected) — grid of purchased books; each card shows remaining downloads
- Download button — calls download endpoint; opens presigned URL in a new tab
- When `downloadCount >= downloadLimit`: button disabled; tooltip "Download limit reached"

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `GET /download/:bookId` — valid purchase, count 0 | Jest + Supertest | `200`; presigned URL returned; `downloadCount` becomes 1 |
| `GET /download/:bookId` — count at limit (5) | Jest + Supertest | `403`; error message "Download limit reached" |
| `GET /download/:bookId` — book not in order | Jest + Supertest | `404` |
| `GET /download/:bookId` — wrong user | Jest + Supertest | `403` |
| `GET /download/:bookId` — unauthenticated | Jest + Supertest | `401` |
| `downloadCount` increment is atomic | Jest + Supertest | Concurrent requests do not exceed limit (use `$inc` + conditional query) |
| `<MyLibraryPage />` — shows books | Vitest + RTL | Each purchased book card rendered with title and download count |
| `<MyLibraryPage />` — limit reached | Vitest + RTL | Download button disabled; tooltip text shown |
| E2E: Full purchase + download | Playwright | Cart → checkout → webhook → library → download URL opens |

---

### Release 6.6 — Wishlist, Reviews + Order History

**Branch:** `feat/social`
**Labels:** `feature`, `reviews`, `wishlist`

#### Server scope
- `GET /api/users/wishlist`, `POST /api/users/wishlist/:bookId`, `DELETE /api/users/wishlist/:bookId`
- `GET /api/books/:id/reviews` — paginated, newest first
- `POST /api/books/:id/reviews` — only buyers who have purchased; one review per book per user
- `PUT /api/books/:id/reviews/:reviewId` — owner only
- `DELETE /api/books/:id/reviews/:reviewId` — owner only
- On review write/edit/delete: atomically update `averageRating` and `totalReviews` on the book document
- `GET /api/orders/my` — already implemented in 6.5; order history page uses the same endpoint

#### Buyer-app scope
- Wishlist heart icon on `<BookCard />` and book detail page — toggles immediately (optimistic update via RTK)
- `/account/orders` — list of past orders (date, books, amount, status)
- Reviews section on `/books/:id` — star input + comment textarea; edit/delete own review inline

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `POST /wishlist/:bookId` — authenticated | Jest + Supertest | `200`; book added to user's wishlist |
| `DELETE /wishlist/:bookId` | Jest + Supertest | `200`; book removed |
| `POST /reviews` — purchased user | Jest + Supertest | `201`; review created; book `averageRating` updated |
| `POST /reviews` — non-purchased user | Jest + Supertest | `403` |
| `POST /reviews` — second review same user | Jest + Supertest | `409 Conflict` (unique constraint) |
| `averageRating` recalculates on review delete | Jest + Supertest | Rating reflects remaining reviews |
| Wishlist icon toggles optimistically | Vitest + RTL | Icon changes immediately before API response |
| Review form — empty comment allowed | Vitest + RTL | Form submits with only a star rating |
| Review form — not purchased | Vitest + RTL | "Purchase to leave a review" message shown; form hidden |

---

### Release 6.7 — Admin Dashboard: Orders, Users + Analytics

**Branch:** `feat/admin-dashboard`
**Labels:** `feature`, `admin`, `analytics`

#### Server scope
- `GET /api/orders` — paginated, filterable by date range and payment status (admin only)
- `GET /api/orders/:id` — full detail with buyer info and per-book download counts (admin only)
- `GET /api/users` — paginated user list (admin only)
- `PATCH /api/users/:id/block` — toggle `isBlocked`; blocked users receive 403 on all subsequent requests
- `GET /api/users/:id/orders` — order history for a specific user (admin only)
- Analytics aggregation endpoints (or computed from existing order data):
  - Revenue by day/month/year
  - Revenue by genre
  - Revenue by book
  - Top 5 bestsellers

#### Admin-app scope
- `/dashboard` — KPI cards (total revenue, orders, users, books) + Recharts line chart (revenue trend with toggle)
- `/orders` — paginated table; date range filter; click row to open detail modal
- `/users` — paginated table; block/unblock inline; click row to view purchase history
- `/analytics` — Recharts pie chart (genre revenue), bar chart (book revenue), date range picker

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| `GET /api/orders` — admin | Jest + Supertest | `200`; paginated order list |
| `GET /api/orders` — buyer | Jest + Supertest | `403` |
| `PATCH /users/:id/block` — block user | Jest + Supertest | `200`; subsequent login attempt returns `403` |
| Blocked user calls any authenticated endpoint | Jest + Supertest | `403 Account blocked` |
| Revenue aggregation for date range | Jest + Supertest | Returns sum matching seeded test orders |
| Dashboard KPI cards render | Vitest + RTL | Total revenue, orders, users, books values shown |
| Analytics charts render | Vitest + RTL | Recharts `<LineChart />` mounts without errors |

---

### Release 6.8 — Hardening + Production Readiness

**Branch:** `feat/hardening`
**Labels:** `feature`, `security`, `performance`

#### Scope
- Rate limiting: `express-rate-limit` — 100 req/15 min global; 10 req/15 min on auth routes
- `helmet` — set all recommended security headers
- `express-mongo-sanitize` — strip `$` and `.` from request bodies
- Zod validation on all remaining unprotected inputs
- Email templates — styled HTML for order confirmation, email verification, and password change
- React error boundaries — catch and display friendly error UI instead of white screen
- Loading skeleton components — DaisyUI skeletons on all data-loading pages
- Light/dark theme toggle — DaisyUI theme stored in `localStorage`; applied on mount
- 404 page — buyer app and admin app
- Accessibility audit — all interactive elements keyboard-navigable; `aria-label` on icon buttons
- Performance baseline — Lighthouse audit on the buyer app; score ≥ 90 for Performance and Accessibility

#### Test Criteria

| Test | Tool | Expected |
| --- | --- | --- |
| Auth route exceeds 10 req/15min | Jest + Supertest | `429 Too Many Requests` |
| Request with `$where` in body | Jest + Supertest | Field stripped; no MongoDB injection |
| `helmet` headers present | Jest + Supertest | `X-Frame-Options`, `X-Content-Type-Options`, etc. in response |
| Error boundary catches thrown component | Vitest + RTL | Fallback UI shown; no white screen |
| Dark mode toggle persists on reload | Vitest + RTL | `localStorage` theme value applied on remount |
| Lighthouse score | Playwright (CI) | Performance ≥ 90; Accessibility ≥ 90 |

---

### Release 6.9 — E2E Test Suite Completion

**Branch:** `feat/e2e-complete`
**Labels:** `testing`, `e2e`, `playwright`

#### Scope

Implement all 10–15 critical Playwright flows documented in the SRS (section 13.4), running against the staging environment (M5):

| Flow | File |
| --- | --- |
| Buyer signup + email verify | `signup-verify.spec.ts` |
| Buyer Google One Tap login | `google-login.spec.ts` |
| Book search + filter + detail | `search-filter.spec.ts` |
| Full purchase flow (Razorpay test mode) | `purchase.spec.ts` |
| PDF download | `download.spec.ts` |
| Wishlist add/remove | `wishlist.spec.ts` |
| Leave + edit + delete review | `reviews.spec.ts` |
| Admin login + create + publish book | `admin-book.spec.ts` |
| Admin order list + detail | `admin-orders.spec.ts` |
| Admin block user | `admin-block.spec.ts` |
| Order history page | `order-history.spec.ts` |
| Refresh token rotation | `token-refresh.spec.ts` |
| Download limit enforcement | `download-limit.spec.ts` |

#### Test Criteria

- [ ] All flows pass in Chromium, Firefox, and WebKit (headless)
- [ ] Total E2E suite runtime < 10 minutes in CI
- [ ] Zero flaky tests (retry count = 0 in final state; flaky tests must be fixed, not retried away)
- [ ] HTML report artifact generated and uploaded on every CI run

---

### Release 6.10 — Production Cutover

**Branch:** `feat/production`
**Labels:** `deployment`, `production`

#### Scope
- MongoDB Atlas: upgrade from M0 free tier to M10 (or M2 shared minimum) for production SLAs
- Atlas IP allowlist: add VPS production IP
- Cloudflare R2 CORS policy: allow production API domain for PUT operations
- Razorpay: switch from test keys to live keys; register production webhook URL
- Nginx on VPS: add production domain config alongside staging
- Certbot: add production domain certificates
- Final environment variable audit — confirm all production secrets are set; no test keys in production `.env`
- Smoke test in production: register a buyer account, purchase a test book, download successfully
- Tag the release: `git tag v1.0.0` and push to GitHub

#### Acceptance Criteria

- [ ] Production buyer app loads at the primary domain over HTTPS
- [ ] Production admin app loads at the admin subdomain over HTTPS
- [ ] A real payment can be processed through Razorpay live mode
- [ ] A purchased PDF can be downloaded via the signed R2 URL
- [ ] All Playwright E2E flows pass against the production URL
- [ ] `v1.0.0` tag exists in the GitHub repository

---

*End of Milestones Document — v1.0.0*
*Last Updated: August 3, 2026*
