# Veritas Imperium — production image (Next.js standalone + Payload CMS)
# Built and pushed to GitHub Container Registry by .github/workflows/release.yml

FROM node:25-alpine AS base
RUN apk add --no-cache libc6-compat

# ── Dependencies ──────────────────────────────────────────────────────────
FROM base AS deps
WORKDIR /app
# .npmrc carries `legacy-peer-deps=true`, which the lockfile was generated with.
# Without it, `npm ci` rejects the lockfile as out of sync.
COPY package.json package-lock.json .npmrc ./
RUN npm ci --legacy-peer-deps

# ── Build ─────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Placeholders scoped to this one command (not baked into the image as ENV).
# Real values are supplied at runtime by Komodo / docker compose.
RUN PAYLOAD_SECRET=build-only-placeholder DATABASE_URL=file:/tmp/build.db npm run build

# ── Runtime ───────────────────────────────────────────────────────────────
FROM base AS runner
WORKDIR /app

ARG APP_VERSION=dev
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP_VERSION=${APP_VERSION} \
    DATABASE_URL=file:/app/data/veritas.db \
    MEDIA_DIR=/app/media

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs \
  && mkdir -p /app/data /app/media && chown -R nextjs:nodejs /app

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --chown=nextjs:nodejs docker/entrypoint.sh /usr/local/bin/entrypoint.sh

USER nextjs
EXPOSE 3000
VOLUME ["/app/data", "/app/media"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz > /dev/null || exit 1

ENTRYPOINT ["/bin/sh", "/usr/local/bin/entrypoint.sh"]
