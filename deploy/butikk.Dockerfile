# Butikken (Next). Bygges fra roten av repoet: docker build -f deploy/butikk.Dockerfile .
FROM node:22-bookworm-slim AS bygg
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN pnpm install --frozen-lockfile --filter @dtc/storefront
COPY apps/storefront apps/storefront

# Next bygger disse inn i sidene, så de må være kjent når bildet bygges. Ingen av dem er hemmelige.
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_BASE_URL
# Nøkkelen til målingen (PostHog). Den er offentlig. Tom: butikken bygges uten måling og uten spørsmålet om kapsler.
ARG NEXT_PUBLIC_POSTHOG_KEY
ENV NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY \
    NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_POSTHOG_KEY=$NEXT_PUBLIC_POSTHOG_KEY \
    NEXT_PUBLIC_DEFAULT_REGION=no \
    NEXT_TELEMETRY_DISABLED=1
RUN cd apps/storefront && pnpm exec next build

FROM node:22-bookworm-slim
ENV NODE_ENV=production PORT=8000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
# Eies av node, som kjører butikken. Filene i public kommer rett fra Mac-en, med rettighetene de har der. Er de
# sjekket ut med umask 077, kan bare eieren lese dem, og da stopper Next ved oppstart (EACCES, 2026-12-23).
COPY --from=bygg --chown=node:node /repo/apps/storefront/.next/standalone ./
COPY --from=bygg --chown=node:node /repo/apps/storefront/.next/static ./apps/storefront/.next/static
COPY --from=bygg --chown=node:node /repo/apps/storefront/public ./apps/storefront/public
USER node
EXPOSE 8000
CMD ["node", "apps/storefront/server.js"]
