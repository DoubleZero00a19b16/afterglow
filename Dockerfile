# ─── Dockerfile ───────────────────────────────────────────────────────────────
# Multi-stage build: development → builder → production
# Build:  docker build --target production -t afterglow-api .
# Dev:    docker build --target development -t afterglow-api:dev .

# ── Stage 1: Base ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS base
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./

# ── Stage 2: Development (hot-reload) ─────────────────────────────────────────
FROM base AS development
RUN npm install
COPY . .
EXPOSE 3000 9229
CMD ["npm", "run", "start:debug"]

# ── Stage 3: Builder ───────────────────────────────────────────────────────────
FROM base AS builder
RUN npm ci
COPY . .
RUN npm run build
RUN npm prune --production

# ── Stage 4: Production ────────────────────────────────────────────────────────
FROM node:20-alpine AS production
RUN apk add --no-cache dumb-init
WORKDIR /app

# Security: run as non-root
RUN addgroup -S afterglow && adduser -S afterglow -G afterglow
USER afterglow

COPY --from=builder --chown=afterglow:afterglow /app/dist ./dist
COPY --from=builder --chown=afterglow:afterglow /app/node_modules ./node_modules
COPY --from=builder --chown=afterglow:afterglow /app/package.json ./

# Create data dir for SQLite (dev/single-node)
RUN mkdir -p data

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s \
  CMD wget -qO- http://localhost:3000/api/v1/health || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main"]
