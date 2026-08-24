# Deploy: Railway backend + Vercel storefront

Task artifact for Step 7 of `08-21-adult-store-site`. This is how to put the
Medusa v2 backend on Railway and the Next.js storefront on Vercel, then run a
mock-channel smoke order. It is not a public README.

CLI note: this machine may not have a global `railway` install. Use
`npx @railway/cli` and `npx vercel`. Do not `npm i -g`.

## Layout

| Piece | Where it runs | How it starts |
|---|---|---|
| Store API + Admin `/app` + worker | Railway (one service) | Docker image; entrypoint runs `medusa db:migrate` then `medusa start` |
| PostgreSQL | Railway plugin | `DATABASE_URL` |
| Redis | Railway plugin | `REDIS_URL` with `?family=0` |
| Storefront | Vercel | Next.js, Root Directory `apps/storefront` |

MVP is a **single backend instance**. Set `MEDUSA_WORKER_MODE=shared` (this is
also Medusa's default). Do not split server/worker into two Railway services.

Admin is served by the backend at `https://<backend-domain>/app`. Do not add an
Admin route on the Vercel project. The storefront has no `/app` or `/admin`
page; visitors only see the store.

## Env key names (PRD vs actual)

PRD R7.2 writes `MEDUSA_BACKEND_URL`. The storefront code reads:

- `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_BASE_URL`
- `NEXT_PUBLIC_DEFAULT_REGION`

A variable named `MEDUSA_BACKEND_URL` (no `NEXT_PUBLIC_`) is ignored. Set the
keys in `apps/storefront/.env.template`. `NEXT_PUBLIC_*` is inlined at
`next build`, so change + redeploy after the Railway URL is known.

Backend CORS keys (already wired in `apps/backend/medusa-config.ts`):

- `STORE_CORS`
- `ADMIN_CORS`
- `AUTH_CORS`

Medusa accepts **comma-separated** origins, for example:

```
STORE_CORS=https://<vercel-domain>
AUTH_CORS=https://<vercel-domain>,https://<backend-domain>
```

Do not commit a made-up production hostname into CORS or git. Fill CORS after
the Vercel domain exists. `apps/backend/.env.production.template` uses
`REPLACE_ME_*` placeholders (fail-closed until replaced). Do not copy
localhost CORS from the development template onto Railway.

## CORS fill order

1. Deploy the Railway backend. Copy its public HTTPS origin.
2. Deploy the Vercel storefront with `NEXT_PUBLIC_MEDUSA_BACKEND_URL` set to that origin.
3. Set `STORE_CORS` (and `AUTH_CORS`) on Railway to the Vercel origin, then **redeploy the backend**.
4. Create a publishable API key in Admin Settings and set `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` on Vercel, then **redeploy the storefront**.

If you set `STORE_CORS` before the Vercel domain exists, browsers will block the Store API.

## Railway (backend)

### Build

Dockerfile: `apps/backend/Dockerfile`. **Build context is the monorepo root**
(workspaces + root `package-lock.json`):

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
```

`railway.toml` at the repo root sets `builder = "DOCKERFILE"` and
`dockerfilePath = "apps/backend/Dockerfile"`. Create the Railway **service**
with Root Directory `/` (repository root), not `apps/backend`.

Image contract (Medusa official production layout):

1. `npm run build` (`medusa build`) in `apps/backend`
2. Runtime cwd is `.medusa/server`
3. `package.json` script `predeploy` = `medusa db:migrate`
4. Production `node_modules` come from the workspace `npm ci` plus `npm prune --omit=dev`, copied into `.medusa/server`. A second `npm install` inside `.medusa/server` is skipped (no lockfile there; the install can hang).
5. Container entrypoint: `npm run predeploy && npm run start`
6. Runtime user is `node` (non-root). Do not add secrets via `COPY`; `.env*` (except templates) is in `.dockerignore`.

Healthcheck path: `/health`. Restart policy: on failure (see `railway.toml`).

Node: **20 LTS** (`node:20-bookworm-slim`), matching `engines`.

### Create the project (dashboard or CLI)

CLI (no global install):

```
npx @railway/cli login
npx @railway/cli whoami
npx @railway/cli init
```

`login` is interactive (browser). If `whoami` says you are not logged in, stop
and use the Railway dashboard instead. Do not loop on a login prompt.

In the Railway project:

1. Add a **PostgreSQL** plugin. It injects `DATABASE_URL`.
2. Add a **Redis** plugin. It injects `REDIS_URL`.
3. Create a **service** from this repo (GitHub import, or `npx @railway/cli up`
   if you are logged in and the directory is linked). Use the Dockerfile above.
4. Paste env vars from `apps/backend/.env.production.template`.

This workspace currently has **no git remote at `E:\codes\standalone`**. Railway
GitHub autodeploy needs the app in a GitHub repo. Until then, use
`npx @railway/cli up` from the monorepo root after login, or import after git
is connected.

### Redis `family=0`

Railway Redis is reached over IPv6 internally. Node's Redis client fails unless
the URL asks for dual-stack / IPv4:

```
REDIS_URL=redis://default:<password>@<redis-host>:6379?family=0
```

If the plugin URL already has `?`, append `&family=0` instead.

### Required production secrets

`JWT_SECRET` and `COOKIE_SECRET` are required. Generate locally, paste into
Railway, never commit:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Also set `NODE_ENV=production`, `MEDUSA_WORKER_MODE=shared`,
`DISABLE_MEDUSA_ADMIN=false`, `HOST=0.0.0.0`. Railway sets `PORT`; the process
honors `process.env.PORT`.

Postgres TLS: production defaults to SSL with `rejectUnauthorized: false`
(Railway). Local compose sets `DATABASE_SSL=false` and `?ssl_mode=disable`
because the Docker Postgres image has no TLS.

Email: `RESEND_API_KEY`, `RESEND_FROM`, `STOREFRONT_URL` (the Vercel origin).
Leaving `RESEND_API_KEY` empty keeps the local HTML outbox behavior; production
should send via Resend from a mail subdomain.

### Admin user (`medusa user`)

There is no first-boot env (`MEDUSA_ADMIN_EMAIL` / `PASSWORD` are not read).
After migrate+start succeed, create an operator from a Railway one-off shell
or local CLI pointed at production `DATABASE_URL`:

```
npx medusa user -e you@example.com -p "<strong-password>"
```

Run it from `apps/backend` (or from `.medusa/server` on the container). Then
open `https://<backend-domain>/app`.

### Migrate on deploy

Every container start runs `predeploy` (`medusa db:migrate`) before `medusa start`.
Do not disable that entrypoint. Empty Postgres on first boot is expected;
the demo seed is **not** run automatically as a separate command. `predeploy`
runs `medusa db:migrate`, which also executes pending `src/migration-scripts`
(including `initial-data-seed`). On a **fresh** Railway database that seeds
the store. On an **already seeded** local database the seed script logs that
countries are already assigned and continues; `medusa start` still comes up.
Use `npm run seed:products` only when you want the ~50 placeholder SKUs.

## Vercel (storefront)

### Project settings

- **Root Directory:** `apps/storefront`
- Framework: Next.js (`apps/storefront/vercel.json` sets `"framework": "nextjs"`)
- Install: npm workspaces. If install cannot see the root lockfile, set
  Install Command to `cd ../.. && npm install` and Build Command to
  `cd ../.. && npm run build --workspace=@dtc/storefront`.

CLI:

```
npx vercel login
npx vercel whoami
npx vercel --cwd apps/storefront
```

`login` is interactive. If `whoami` fails, record the blocker and use the
Vercel dashboard, or skip public deploy and run the local production smoke.

This directory has no git remote. Vercel Git integration needs a GitHub/GitLab
import of the monorepo. `npx vercel` can deploy from the working tree when you
are logged in.

Do **not** buy a paid plan for this smoke. Hobby/free is enough.

### Env on Vercel

Copy `apps/storefront/.env.template`. Production values:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `https://<railway-backend>` (no trailing slash) |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | key created in Admin > Settings > Publishable API Keys |
| `NEXT_PUBLIC_BASE_URL` | `https://<vercel-domain>` |
| `NEXT_PUBLIC_DEFAULT_REGION` | `dk` (matches the demo Europe region) |

Publishable key: after Admin login, Settings > Publishable API Keys > Create.
Link it to the Default Sales Channel. Do not put secret API keys in Vercel
`NEXT_PUBLIC_*`.

### Images

`next.config.js` `images.remotePatterns` allows localhost, picsum, S3,
`*.up.railway.app`, `*.railway.app`, `*.vercel.app`, and the hostname of
`NEXT_PUBLIC_MEDUSA_BACKEND_URL` when it is set. No unused production domain
is hardcoded.

## Local production smoke (required even if cloud login fails)

Postgres and Redis must already be up (`docker-compose.yml`:
`medusa-postgres` on 5432, `medusa-redis` on host 6380). Do not stop those
containers.

1. Free ports 9000 and 8000 (stop `medusa develop` / `next dev` if they hold them).
2. Build the backend image (Windows often 5–15 minutes):

```
docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
```

3. Generate throwaway secrets in the shell only (not in git):

```
$env:JWT_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
$env:COOKIE_SECRET = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
docker compose -f docker-compose.prod.yml up --no-build -d
```

`STORE_CORS` in that compose file is `http://localhost:8000`. Redis is
`redis://host.docker.internal:6380`. The compose file sets `name:
dtc-backend-prod` so postgres/redis from `docker-compose.yml` are a
different project (not orphans). Do not merge the two compose files
(`-f docker-compose.yml -f docker-compose.prod.yml`): that would rename
the data stack and can look like empty volumes. Do not pass
`--remove-orphans` against `docker-compose.yml`.

4. Wait until healthy, then:

```
curl http://localhost:9000/health
```

Expect `OK`.

5. Storefront production server, still pointed at `http://localhost:9000`
   via `apps/storefront/.env.local`:

```
npm run build --workspace=@dtc/storefront
npm run start --workspace=@dtc/storefront
```

(`next start -p 8000` is the workspace start script.)

6. Guest checkout smoke (Store API; same Postgres, so the publishable key in
   `.env.local` works):

```
$env:MEDUSA_BACKEND_URL = "http://localhost:9000"
$env:PUBLISHABLE_KEY = "<NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY from .env.local>"
node scripts/local-prod-smoke.mjs
```

Browser equivalent: Age gate → browse → add to cart → guest checkout → choose
**pp_mock** → confirm → order confirmation. The script asserts
`payment_status=captured`.

7. Stop what you started. Leave `medusa-postgres` and `medusa-redis` running:

```
docker compose -f docker-compose.prod.yml down
```

Stop the Next process on 8000 as well. Confirm nothing still listens on 9000/8000.

## Production smoke on Railway + Vercel (AC8)

Same cart path against the public URLs, with `STORE_CORS` already including the
Vercel origin and a production publishable key. AC8 is **not** met until that
public order succeeds. If CLI login is blocked, say so in the implementation
report and do not claim AC8.

## Quality check after Step 7 files

```
npm run lint
```

Full `turbo build` is optional if the backend image build and
`npm run build --workspace=@dtc/storefront` already passed.
