# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
ENV COREPACK_ENABLE_STRICT=0
RUN corepack enable && corepack prepare pnpm@10.28.0 --activate

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
  pnpm install --frozen-lockfile --ignore-scripts --store-dir /pnpm/store

FROM base AS prod-deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
  pnpm install --prod --frozen-lockfile --ignore-scripts --store-dir /pnpm/store

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SITE_URL=
ARG NEXT_PUBLIC_GITHUB_REPO=mmt20/dev-interview-qa
ARG NEXT_PUBLIC_GITHUB_BRANCH=main
ARG RENDER_EXTERNAL_URL=
ARG RENDER_GIT_COMMIT=
ARG RENDER_GIT_BRANCH=
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_GITHUB_REPO=${NEXT_PUBLIC_GITHUB_REPO}
ENV NEXT_PUBLIC_GITHUB_BRANCH=${NEXT_PUBLIC_GITHUB_BRANCH}
ENV RENDER_EXTERNAL_URL=${RENDER_EXTERNAL_URL}
ENV RENDER_GIT_COMMIT=${RENDER_GIT_COMMIT}
ENV RENDER_GIT_BRANCH=${RENDER_GIT_BRANCH}
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build && test -f .next/csp-hashes.json

FROM node:22-alpine AS runner
WORKDIR /app

LABEL org.opencontainers.image.title="dev-interview-qa" \
  org.opencontainers.image.description="Open-source, Git-first interview preparation covering Frontend, Backend, and DevOps in English and Arabic." \
  org.opencontainers.image.source="https://github.com/mmt20/dev-interview-qa" \
  org.opencontainers.image.licenses="MIT AND CC-BY-4.0"

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=prod-deps --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.build ./.build
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json
COPY --from=builder --chown=nextjs:nodejs /app/next.config.ts ./next.config.ts

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/version').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "exec node_modules/.bin/next start -H 0.0.0.0 -p ${PORT:-3000}"]
