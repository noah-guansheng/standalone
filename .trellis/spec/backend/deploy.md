# Deploy

Docker image, Railway backend, Vercel storefront env names, Redis, CORS, secrets.

## When this applies

Dockerfile, `railway.toml`, compose files, `medusa-config.ts` Redis/CORS, env templates, or production smoke.

## Topology

| Piece | Where | Start |
|-------|--------|--------|
| Store API + Admin `/app` + worker | Railway, **one** service | Image entrypoint: `predeploy` then `start` |
| PostgreSQL | Railway plugin | `DATABASE_URL` |
| Redis | Railway plugin | `REDIS_URL` with `?family=0` |
| Storefront | Vercel, Root Directory `apps/storefront` | Next.js |

`MEDUSA_WORKER_MODE=shared` (also Medusa default). Do not split server/worker into two Railway services for MVP.

Admin is `https://<backend-domain>/app`. The storefront has no `/app` or `/admin` page.

## Redis modules (required)

`defineConfig` in `@medusajs/utils` auto-registers Redis modules only when `EXECUTION_CONTEXT=cloud`. This project is not Cloud. `medusa-config.ts` **must** keep:

- `@medusajs/medusa/cache-redis`
- `@medusajs/medusa/event-bus-redis`
- `@medusajs/medusa/workflow-engine-redis`
- `@medusajs/medusa/locking` with provider `@medusajs/medusa/locking-redis`

Local: `REDIS_URL=redis://localhost:6380` (`docker-compose.yml` maps host **6380** -> 6379). Do not document 6379 as the host port.

Railway: append `?family=0` (or `&family=0` if a query string exists). Node's Redis client fails on Railway IPv6 without it.

## Docker

Build **from repository root** (workspaces + root `package-lock.json`):

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
```

`railway.toml`: `builder = "DOCKERFILE"`, `dockerfilePath = "apps/backend/Dockerfile"`. Railway service Root Directory is `/`, not `apps/backend`.

Image contract:

1. `npm ci` at repo root, `npm run build` (`medusa build`) in `apps/backend`.
2. Runtime cwd is `.medusa/server`.
3. `predeploy` = `medusa db:migrate`.
4. Production `node_modules` come from workspace `npm ci` + `npm prune --omit=dev`, copied into the server dir. **Do not** `npm install` inside `.medusa/server` (no lockfile; install can hang).
5. Entrypoint: `npm run predeploy && exec npm run start`.
6. `USER node`. No secrets via `COPY`. Healthcheck `GET /health`.
7. Node 20 (`node:20-bookworm-slim`). `DISABLE_MEDUSA_ADMIN=false` at build so Admin is compiled in.

Local prod compose: `docker-compose.prod.yml`, project name `dtc-backend-prod`. Redis `redis://host.docker.internal:6380`. Do not merge with `docker-compose.yml`. Do not `--remove-orphans` on the data stack.

## Env key names (PRD vs code)

PRD R7.2 writes `MEDUSA_BACKEND_URL`. The storefront reads:

- `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_BASE_URL`
- `NEXT_PUBLIC_DEFAULT_REGION` (demo region country `dk`)

A variable named `MEDUSA_BACKEND_URL` is ignored. `NEXT_PUBLIC_*` is inlined at `next build`; change then redeploy.

Backend CORS (`medusa-config.ts`): `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS` (comma-separated origins). Local template includes `http://localhost:8000` (Velora) and `http://localhost:8001` (Rowan). Restart Medusa after changing CORS. Do not copy those localhost origins onto Railway.

Production template `apps/backend/.env.production.template` uses `REPLACE_ME_STOREFRONT_ORIGIN` and `REPLACE_ME_BACKEND_ORIGIN`. Leave those tokens until real domains exist (fail closed). Do not copy localhost CORS onto Railway.

Fill order: deploy Railway -> deploy Vercel with backend URL -> set `STORE_CORS`/`AUTH_CORS` to the Vercel origin -> redeploy backend -> create publishable key -> set it on Vercel -> redeploy storefront.

## Secrets

`JWT_SECRET` and `COOKIE_SECRET` are required in production. Generate locally, paste into Railway, **never commit**:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Also: `NODE_ENV=production`, `HOST=0.0.0.0`, Railway `PORT`. Email: `RESEND_API_KEY`, `RESEND_FROM`, `STOREFRONT_URL`. Empty Resend key keeps outbox behavior; production should send from a mail subdomain.

No first-boot admin env. After migrate+start: `npx medusa user -e you@example.com -p "<password>"` from `apps/backend` or `.medusa/server`.

## Scenario: Railway image with Redis and CORS

### 1. Scope / Trigger

Infra: image layout, Redis dual-stack, fail-closed CORS, secret handling. Triggered by deploy or Dockerfile edits.

### 2. Signatures

- Build: `docker build -f apps/backend/Dockerfile .` (context `.`).
- Runtime: `docker-entrypoint.sh` -> `npm run predeploy` -> `npm run start`.
- Health: `GET /health` returns `OK`.
- Config: `projectConfig.http.storeCors | adminCors | authCors | jwtSecret | cookieSecret`.
- Storefront build: `process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL`.

### 3. Contracts

| Key | Required in production | Notes |
|-----|------------------------|-------|
| `DATABASE_URL` | Yes | Plugin; TLS unless `DATABASE_SSL=false` |
| `REDIS_URL` | Yes | Must include `family=0` on Railway |
| `JWT_SECRET` | Yes | Not in git |
| `COOKIE_SECRET` | Yes | Not in git |
| `STORE_CORS` | Yes | Real Vercel origin, not localhost, not `REPLACE_ME_*` at runtime |
| `ADMIN_CORS` | Yes | Backend origin serving `/app` |
| `AUTH_CORS` | Yes | Storefront + backend origins |
| `MEDUSA_WORKER_MODE` | Yes | `shared` |
| `DISABLE_MEDUSA_ADMIN` | Yes | `false` |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Storefront | No trailing slash; not `MEDUSA_BACKEND_URL` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Storefront | Admin-created `pk_` |

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| Missing JWT/COOKIE in prod compose | Compose refuses to start (`${JWT_SECRET:?...}`) |
| `REDIS_URL` without `family=0` on Railway | Redis client connection failures |
| CORS still `REPLACE_ME_*` | Browser blocks Store API |
| CORS copied from `.env.template` localhost | Production browsers reject |
| `MEDUSA_BACKEND_URL` only on Vercel | SDK stays on default or empty; storefront cannot call Store API |
| `npm install` in `.medusa/server` | Hang / re-resolve without lockfile |
| Two Railway services from this Dockerfile | Split worker/Admin confusion; Admin would not be on Vercel anyway |

### 5. Good / Base / Bad Cases

- **Good**: Root-context image, `USER node`, `/health` OK, Redis `?family=0`, CORS = real Vercel origin, storefront `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://<railway>`.
- **Base**: Local `docker-compose.prod.yml` + host Redis 6380 + `STORE_CORS=http://localhost:8000` + guest mock order (`scripts/local-prod-smoke.mjs`).
- **Bad**: `docker build` with context `apps/backend` (workspace lockfile missing); or documenting `pnpm deploy`.

### 6. Tests Required

- Image: `curl http://localhost:9000/health` after compose up.
- Smoke: `node scripts/local-prod-smoke.mjs` with `$env:MEDUSA_BACKEND_URL` and `$env:PUBLISHABLE_KEY` in PowerShell; assert `payment_status=captured`.
- After catalog changes on a running storefront: delete `apps/storefront/.next` (force-cache otherwise shows stale lists). See frontend data-fetching notes.
- No automated Docker unit test in-repo; do not skip the smoke when changing the Dockerfile.

PowerShell for secrets (do not use `VAR=value cmd`):

```powershell
$env:JWT_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
$env:COOKIE_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
docker compose -f docker-compose.prod.yml up --no-build -d
```

### 7. Wrong vs Correct

#### Wrong

```
cd apps/backend && docker build -t dtc-backend:prod .
REDIS_URL=redis://default:pass@redis.railway.internal:6379
STORE_CORS=http://localhost:8000
# Vercel
MEDUSA_BACKEND_URL=https://backend.example
```

#### Correct

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
REDIS_URL=redis://default:pass@redis.railway.internal:6379?family=0
STORE_CORS=https://<vercel-domain>
NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://<backend-domain>
```
