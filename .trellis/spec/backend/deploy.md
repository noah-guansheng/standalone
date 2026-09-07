# Deploy

Docker image, EC2 Medusa stack, Vercel storefronts, Redis, CORS, secrets.

## When this applies

Dockerfile, `deploy/ec2/`, compose files, `medusa-config.ts` Redis/CORS, env templates, Admin Store settings, or production smoke.

## Topology

| Piece | Where | Start |
|-------|--------|--------|
| TLS + public hostname | AWS ALB in `ap-east-1` | Listener **443** (ACM cert). Health check `GET /health` |
| Store API + Admin `/app` + worker | AWS EC2 `18.167.68.113`, Compose project `dtc-medusa` | Image entrypoint: `predeploy` then `start` on **:9000** |
| PostgreSQL | Same Compose, named volume `dtc_medusa_pgdata` | `DATABASE_URL` inside the Docker network |
| Redis | Same Compose, named volume `dtc_medusa_redis` | `REDIS_URL=redis://redis:6379` (no Railway `family=0`) |
| Uploaded images / video | Private S3 + CloudFront | `S3_FILE_URL` = CloudFront origin |
| Storefronts | Vercel, Root Directory `apps/storefront` and `apps/storefront-pet` | Next.js |

`MEDUSA_WORKER_MODE=shared`. Do not split server/worker into two containers for MVP.

Admin is `https://<api-hostname>/app` (ALB HTTPS). The storefronts have no `/app` or `/admin` page. Do not put Admin on Vercel.

This EC2 already runs alphabrief, captionpair, Nacos, and **x-ui/xray on instance 443**. ALB 443 is on the load balancer, not the instance, so it does not collide with x-ui. Do not bind 80 or 443 on the instance. Do not reuse captionpair Postgres/Redis. Do not publish 5432 or 6379. Publish **9000** only; instance security group must allow 9000 from the **ALB security group**, not `0.0.0.0/0`.

`railway.toml` is leftover. Do not document Railway as the production path.

## What stays on the server env vs Admin

**Server env** (`deploy/ec2/.env`, restart required): `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY`, `STORE_CORS` / `ADMIN_CORS` / `AUTH_CORS`, `HOST` / `PORT`. CORS cannot hot-reload.

**Admin > Store settings** (`/app/store-settings`): storefront URLs, NOWPayments keys/sandbox, Resend, support inbox, OpenAI chat, Meta CAPI, 1688 ingest token. Secrets are encrypted at rest (`COOKIE_SECRET` / `JWT_SECRET`, AES-256-GCM, prefix `enc:v1:`). Empty secret field on save leaves the current value.

**S3** (`S3_FILE_*`): save in Admin and in the server env. The file module is registered at process start (`acl: false` so new AWS buckets with Block Public Access work). `S3_FILE_URL` must be the CloudFront origin, not the raw S3 website URL.

## ALB

- Listener: HTTPS 443, ACM certificate in `ap-east-1` for the API hostname.
- Target group: instance protocol HTTP, port **9000**, health check path `/health`, matcher 200.
- DNS: API hostname **A/ALIAS to the ALB**, not to `18.167.68.113`.
- ALB security group: inbound 443 from the internet.
- Instance security group: inbound **22** from your IP; inbound **9000** from the ALB security group only. No public 80.

## S3 bucket

Keep **Block all public access** on (all four toggles). New buckets also use Bucket owner enforced (ACLs off). Medusa therefore omits object ACLs.

The storefront still needs unauthenticated image/video URLs. Serve them with CloudFront Origin Access Control (OAC) on this bucket. Production `S3_FILE_URL` is `https://d2dvyz9h3vne9m.cloudfront.net` (bucket `xandria-media-prod`, region `ap-east-1`). Do not set `public-read` on objects and do not turn the bucket into a public website.

IAM user (or later instance role) needs `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket` on this bucket only. Region: `ap-east-1`. Default encryption SSE-S3 is enough.

Local smoke: put the access keys in `apps/backend/.env` (gitignored; copy from `.env.template`). From `apps/backend` run `npm run check:s3`. Do not paste keys into git or chat.

Do not create a public bucket "so Medusa works". Uploads would then be listable on `s3.amazonaws.com`.

## Redis modules (required)

`defineConfig` in `@medusajs/utils` auto-registers Redis modules only when `EXECUTION_CONTEXT=cloud`. This project is not Cloud. `medusa-config.ts` **must** keep:

- `@medusajs/medusa/cache-redis`
- `@medusajs/medusa/event-bus-redis`
- `@medusajs/medusa/workflow-engine-redis`
- `@medusajs/medusa/locking` with provider `@medusajs/medusa/locking-redis`

Local: `REDIS_URL=redis://localhost:6380` (`docker-compose.yml` maps host **6380** -> 6379). Do not document 6379 as the host port.

EC2 Compose Redis is hostname `redis` on the internal network. Do not append `?family=0` (that was Railway IPv6).

## Docker

Build **from repository root** (workspaces + root `package-lock.json`):

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
```

EC2: `deploy/ec2/docker-compose.yml` builds with context `../..`. Copy `deploy/ec2/env.example` to `deploy/ec2/.env` on the host.

Image contract:

1. `npm ci` at repo root, `npm run build` (`medusa build`) in `apps/backend`.
2. Runtime cwd is `.medusa/server`.
3. `predeploy` = `medusa db:migrate`.
4. Production `node_modules` come from workspace `npm ci` + `npm prune --omit=dev`, copied into the server dir. **Do not** `npm install` inside `.medusa/server` (no lockfile; install can hang).
5. Entrypoint: `npm run predeploy && exec npm run start`.
6. `USER node`. No secrets via `COPY`. Healthcheck `GET /health`.
7. Node 20 (`node:20-bookworm-slim`). `DISABLE_MEDUSA_ADMIN=false` at build so Admin is compiled in.
8. Dockerfile copies `apps/storefront/package.json` and `apps/storefront-pet/package.json` so workspace `npm ci` resolves. `.dockerignore` excludes the rest of those apps.

Local prod compose: `docker-compose.prod.yml`, project name `dtc-backend-prod`. Redis `redis://host.docker.internal:6380`. Do not merge with `docker-compose.yml`. Do not `--remove-orphans` on the data stack.

## Env key names (PRD vs code)

PRD R7.2 writes `MEDUSA_BACKEND_URL`. The storefront reads:

- `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_BASE_URL`
- `NEXT_PUBLIC_DEFAULT_REGION` (demo region country `dk`)

A variable named `MEDUSA_BACKEND_URL` is ignored. `NEXT_PUBLIC_*` is inlined at `next build`; change then redeploy.

Backend CORS (`medusa-config.ts`): `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS` (comma-separated origins). Local template includes `http://localhost:8000` (Xandria) and `http://localhost:8001` (The Happy Tail). Production storefront origins are `https://shopxandria.com` and `https://thehappytail.shop`. Restart Medusa after changing CORS. Do not copy those localhost origins onto EC2.

Production template `apps/backend/.env.production.template` and `deploy/ec2/env.example` use `REPLACE_ME_BACKEND_ORIGIN`. Leave those tokens until a real API hostname exists (fail closed).

Fill order: ACM cert + ALB (443 -> instance 9000) -> DNS ALIAS for the API hostname to the ALB -> deploy EC2 Compose -> deploy Vercel with `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://<api-hostname>` -> set `STORE_CORS`/`AUTH_CORS` to the Vercel origins if they differ -> recreate backend container -> create two publishable keys in Admin -> set them on Vercel -> redeploy storefronts -> fill Admin Store settings (NOWPayments, Resend, ...) and S3/CloudFront.

## Secrets

`JWT_SECRET` and `COOKIE_SECRET` are required in production. Generate locally, paste into `deploy/ec2/.env`, **never commit**:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Also: `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT=9000`, `POSTGRES_PASSWORD`. Email, crypto, OpenAI, Meta, and 1688 ingest belong in Admin Store settings (env remains a fallback). Empty Resend key keeps outbox behavior; production should send from a mail subdomain.

No first-boot admin env. After migrate+start: `docker compose -f deploy/ec2/docker-compose.yml exec backend npx medusa user -e you@example.com -p "<password>"`.

## Host already provided

From the Sep 2 inventory of this EC2:

| Item | Value |
|------|--------|
| IP | `18.167.68.113` |
| SSH | `ec2-user`, key at `e:\codes\whitelist-release-docs\private.key` |
| OS | Amazon Linux 2023, 8 vCPU, ~15 GB RAM, ~300 GB disk |
| Docker | 25 + Compose v5, sudo nopass |
| Occupied | alphabrief, captionpair, vcc, Nacos, x-ui on **instance 443**/2096 |
| Free for us | host **9000** for the ALB target (SG-restricted). Do not publish 80, 443, 5432, or 6379 |

Do not paste that private key into git or chat. Windows OpenSSH needs a copy of the key with a tight ACL before `ssh -i` will accept it.

## Still needed from the operator before go-live

1. **API hostname** (example `api.shopxandria.com`) with DNS **A/ALIAS to the ALB**, plus an ACM certificate in `ap-east-1`. Do not point the API hostname at the EC2 public IP.
2. **Security groups**: instance inbound TCP **22** (already) and **9000 from the ALB SG only**. ALB inbound **443**. Do not open 80, 5432, or 6379 on the instance.
3. **Vercel**: two projects, domains `shopxandria.com` and `thehappytail.shop` CNAME to Vercel.
4. After Admin is up: create the first user, two `pk_` keys, fill Store settings (NOWPayments, Resend DNS, support inbox). Adult NOWPayments can be applied; IPN URL is `https://<api-hostname>/hooks/payment/nowpayments_adult`.
5. **S3 + CloudFront** before publishing adult journal video or relying on uploaded product images. Block public access on the bucket. `S3_FILE_URL` is the CloudFront URL.
6. Legal entity / FROM address for live mail.

## Scenario: EC2 image with Redis and CORS

### 1. Scope / Trigger

Infra: image layout, internal Postgres/Redis, fail-closed CORS, secret handling. Triggered by deploy or Dockerfile edits.

### 2. Signatures

- Build: `docker build -f apps/backend/Dockerfile .` (context `.`).
- Runtime: `docker-entrypoint.sh` -> `npm run predeploy` -> `npm run start`.
- Health: `GET /health` returns `OK`.
- Config: `projectConfig.http.storeCors | adminCors | authCors | jwtSecret | cookieSecret`.
- Storefront build: `process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL`.

### 3. Contracts

| Key | Required in production | Notes |
|-----|------------------------|-------|
| `DATABASE_URL` | Yes | Compose Postgres; `DATABASE_SSL=false` on this host |
| `REDIS_URL` | Yes | `redis://redis:6379` on the Compose network |
| `JWT_SECRET` | Yes | Not in git |
| `COOKIE_SECRET` | Yes | Not in git; also encrypts Admin Store settings |
| `STORE_CORS` | Yes | Real Vercel origins, not localhost, not `REPLACE_ME_*` at runtime |
| `ADMIN_CORS` | Yes | Public API origin serving `/app` |
| `AUTH_CORS` | Yes | Storefront + API origins |
| `MEDUSA_WORKER_MODE` | Yes | `shared` |
| `DISABLE_MEDUSA_ADMIN` | Yes | `false` |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | Storefront | No trailing slash; not `MEDUSA_BACKEND_URL` |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Storefront | Admin-created `pk_` per shop |
| `S3_FILE_URL` + `S3_ACCESS_KEY_ID` + `S3_SECRET_ACCESS_KEY` + `S3_REGION` + `S3_BUCKET` | Before adult video publish | All required together at process start. Registers `file-s3` with `acl: false`. `S3_FILE_URL` is CloudFront. Optional `S3_ENDPOINT`. See [Journal Stories](./journal-stories.md). |
| `BACKEND_PUBLIC_URL` | For NOWPayments IPN | Origin of this backend, no trailing slash. Also in Admin Store settings. |

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| Missing JWT/COOKIE in EC2 compose | Compose refuses to start (`${JWT_SECRET:?...}`) |
| CORS still `REPLACE_ME_*` | Browser blocks Store API and Admin |
| CORS copied from `.env.template` localhost | Production browsers reject |
| `MEDUSA_BACKEND_URL` only on Vercel | SDK stays on default or empty; storefront cannot call Store API |
| `npm install` in `.medusa/server` | Hang / re-resolve without lockfile |
| Binding Medusa to instance 443 | Collides with x-ui/xray |
| Reusing captionpair Postgres | Mixed catalogs / destroyed data |
| Opening instance 9000 to `0.0.0.0/0` | Admin and Store API on the public internet, bypassing the ALB |
| S3 Block Public Access off + public-read | Objects listable on `s3.amazonaws.com`; PutObject also fails on ACL-disabled buckets |

### 5. Good / Base / Bad Cases

- **Good**: Root-context image, `USER node`, `/health` OK, ALB 443 -> instance 9000 (SG from ALB only), CORS = real Vercel origins, storefront `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://<api-hostname>`, private S3 + CloudFront, Admin Store settings filled.
- **Base**: Local `docker-compose.prod.yml` + host Redis 6380 + `STORE_CORS=http://localhost:8000` + guest mock order (`scripts/local-prod-smoke.mjs`).
- **Bad**: `docker build` with context `apps/backend` (workspace lockfile missing); documenting Railway or `pnpm deploy`; putting Admin on Vercel.

### 6. Tests Required

- Image: `curl http://localhost:9000/health` after local prod compose up, or `curl https://<api-hostname>/health` through the ALB.
- Smoke: `node scripts/local-prod-smoke.mjs` with `$env:MEDUSA_BACKEND_URL` and `$env:PUBLISHABLE_KEY` in PowerShell; assert `payment_status=captured`.
- After catalog changes on a running storefront: delete `apps/storefront/.next` (force-cache otherwise shows stale lists). See frontend data-fetching notes.
- No automated Docker unit test in-repo; do not skip the smoke when changing the Dockerfile.

PowerShell for local prod secrets (do not use `VAR=value cmd`):

```powershell
$env:JWT_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
$env:COOKIE_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
docker compose -f docker-compose.prod.yml up --no-build -d
```

EC2 (from the repo root on the host):

```
cd deploy/ec2
cp env.example .env
# fill .env, then:
docker compose --env-file .env up -d --build
```

### 7. Wrong vs Correct

#### Wrong

```
cd apps/backend && docker build -t dtc-backend:prod .
STORE_CORS=http://localhost:8000
# Vercel
MEDUSA_BACKEND_URL=https://api.example
# bind 80 or 443 on this EC2
# point API DNS at 18.167.68.113 instead of the ALB
```

#### Correct

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
STORE_CORS=https://shopxandria.com,https://thehappytail.shop
NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://<api-hostname>
# ALB 443 -> instance :9000; instance SG allows 9000 from the ALB only
S3_FILE_URL=https://d2dvyz9h3vne9m.cloudfront.net
```
