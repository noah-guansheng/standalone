# syntax=docker/dockerfile:1
# Medusa v2 production image (Node 20 LTS, matches engines in package.json).
#
# Build from the monorepo root so npm workspaces and the root lockfile resolve:
#   docker build -f apps/backend/Dockerfile -t dtc-backend:prod .
#
# Railway: set builder to DOCKERFILE with dockerfilePath apps/backend/Dockerfile
# (legacy). Production path is EC2 compose in deploy/ec2/.

FROM node:20-bookworm-slim AS builder

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable

COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/storefront/package.json ./apps/storefront/
COPY apps/storefront-pet/package.json ./apps/storefront-pet/

RUN npm ci

COPY apps/backend ./apps/backend

# Admin must be compiled into .medusa/server (do not set DISABLE_MEDUSA_ADMIN=true here).
ENV DISABLE_MEDUSA_ADMIN=false

WORKDIR /app/apps/backend
RUN npm run build

# .medusa/server has no lockfile, so a second `npm install` re-resolves the
# whole tree from the registry and can hang for a long time. Reuse the
# workspace install: prune devDependencies, then copy node_modules with
# symlinks dereferenced so the runtime image is self-contained.
WORKDIR /app
RUN npm prune --omit=dev \
  && mkdir -p /prod/server /prod/nm \
  && cp -a /app/apps/backend/.medusa/server/. /prod/server/ \
  && for entry in /app/node_modules/*; do \
       name="$(basename "$entry")"; \
       [ "$name" = "@dtc" ] && continue; \
       cp -aL "$entry" "/prod/nm/$name"; \
     done \
  && cp -a /app/node_modules/.bin /prod/nm/.bin \
  && mv /prod/nm /prod/server/node_modules

FROM node:20-bookworm-slim AS runner

WORKDIR /server

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && corepack enable \
  && chown node:node /server

ENV NODE_ENV=production \
    PORT=9000 \
    HOST=0.0.0.0 \
    MEDUSA_WORKER_MODE=shared \
    DISABLE_MEDUSA_ADMIN=false

COPY --from=builder --chown=node:node /prod/server ./

# Migrate on every container start, then exec the CMD (medusa start).
# Written in the image so Windows CRLF cannot break the entrypoint.
RUN printf '%s\n' \
  '#!/bin/sh' \
  'set -e' \
  'npm run predeploy' \
  'exec "$@"' \
  > /usr/local/bin/docker-entrypoint.sh \
  && chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 9000

HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||9000)+'/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

USER node

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["npm", "run", "start"]
