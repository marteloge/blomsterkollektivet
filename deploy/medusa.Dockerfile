# Medusa med admin. Bygges fra roten av repoet: docker build -f deploy/medusa.Dockerfile .
FROM node:22-bookworm-slim AS bygg
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN pnpm install --frozen-lockfile --filter @dtc/backend
COPY apps/backend apps/backend

# Admin får adressen til butikken bygget inn, til lenkene «se i butikken».
ARG STOREFRONT_URL
ENV STOREFRONT_URL=$STOREFRONT_URL
RUN cd apps/backend && pnpm exec medusa build
# Det Medusa trenger for å kjøre, uten byggeverktøyene. Versjonene kommer fra pnpm-lock.yaml.
RUN pnpm --filter @dtc/backend deploy --prod /kjor

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=bygg /repo/apps/backend/.medusa/server ./
COPY --from=bygg /kjor/node_modules ./node_modules
EXPOSE 9000
# Migrerer før start. Skriptene i src/migration-scripts kjøres også, én gang hver.
CMD ["sh", "-c", "npx medusa db:migrate && exec npx medusa start"]
