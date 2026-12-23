# MCP-tjenesten (apps/mcp). Bygges fra roten av repoet: docker build -f deploy/mcp.Dockerfile .
FROM node:22-bookworm-slim AS bygg
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
COPY apps/mcp/package.json apps/mcp/
RUN pnpm install --frozen-lockfile --filter @dtc/mcp
COPY apps/mcp apps/mcp
RUN cd apps/mcp && pnpm run build
# Bare det tjenesten trenger for å kjøre. Versjonene kommer fra pnpm-lock.yaml.
RUN pnpm --filter @dtc/mcp deploy --prod /kjor

FROM node:22-bookworm-slim
ENV NODE_ENV=production PORT=9200
WORKDIR /app
COPY --from=bygg /kjor/package.json ./
COPY --from=bygg /kjor/node_modules ./node_modules
COPY --from=bygg /repo/apps/mcp/dist ./dist
USER node
EXPOSE 9200
CMD ["node", "dist/index.js"]
