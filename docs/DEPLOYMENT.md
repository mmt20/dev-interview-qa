# Deployment & Release Guide

## 1. Guaranteed Production Target: Node.js / Docker

This platform uses **Standard Next.js Build-Time SSG** (`generateStaticParams()` + `dynamicParams = false`) served by `next start` so that:

- `src/proxy.ts` (Node.js runtime) reads the post-build `.next/csp-hashes.json` manifest directly from disk.
- Native `next.config.ts` security headers and `/` → `/en` HTTP `307` redirects remain active.
- Build-time `opengraph-image.tsx` PNGs, static `/api/version`, `/robots.txt`, and `/sitemap.xml` are served without a database or dynamic SSR.

### Environment Variables

Copy `.env.example` and configure build-time values:

| Variable                    | Default                                | Purpose                                                                 |
| --------------------------- | -------------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`      | `https://dev-interview-qa.example.com` | Canonical base URL for SEO, `sitemap.xml`, OG cards, and `/md/` exports |
| `NEXT_PUBLIC_GITHUB_REPO`   | `mmt20/dev-interview-qa`               | Target GitHub repository (`owner/repo`) for Edit/Translate/Commit links |
| `NEXT_PUBLIC_GITHUB_BRANCH` | `main`                                 | Default branch used in GitHub edit URLs                                 |
| `PORT`                      | `3000`                                 | HTTP server port                                                        |

> **Important:** Because Next.js bakes `NEXT_PUBLIC_*` values at build time, pass them as Docker `--build-arg` values (see `docker-compose.yml`).

### Build & Run with Docker

```bash
docker build \
  --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain.com \
  --build-arg NEXT_PUBLIC_GITHUB_REPO=mmt20/dev-interview-qa \
  -t dev-interview-qa:0.1.0 .

docker run -d \
  --name dev-interview-qa \
  -p 3000:3000 \
  --restart unless-stopped \
  dev-interview-qa:0.1.0
```

Or with Docker Compose (defaults to `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, `init: true`, `no-new-privileges:true`, and consistent `${PORT:-3000}` port mapping/healthcheck):

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com docker compose up --build -d
```

The `Dockerfile` uses BuildKit cache mounts (`id=pnpm-store`) so `deps` and `prod-deps` share a single pnpm store, and attaches OCI metadata labels to the `runner` image.

### CI Docker Runtime Smoke Test

Every pull request and `main` push runs the `docker-smoke` job in `.github/workflows/ci.yml`:

- Builds the production image with BuildKit and real commit/branch build args (`RENDER_GIT_COMMIT`, `RENDER_GIT_BRANCH`).
- Starts the container with `PORT=10000` (matching Render) and verifies:
  1. `GET /api/version` returns HTTP `200` with the expected `commitSha`.
  2. `GET /` returns HTTP `307` redirecting to `/en`.
  3. `GET /en` returns HTTP `200` with a strict `Content-Security-Policy` containing `script-src 'self' 'sha256-` and no `'unsafe-inline'` or `'unsafe-eval'`.

### Deploy on Render.com (Recommended Managed Host)

Render runs the Docker image as a long-lived Node.js container with `next start`, so `src/proxy.ts` reads `.next/csp-hashes.json` directly from disk and strict hash-based CSP works out of the box.

- **Option A — Blueprint (`render.yaml`):**
  1. Push `main` (including `render.yaml` and the updated `Dockerfile`) to `https://github.com/mmt20/dev-interview-qa`.
  2. In the Render Dashboard, choose **New → Blueprint** and select `mmt20/dev-interview-qa`.
  3. Render automatically provisions the `dev-interview-qa` Docker web service with `healthCheckPath: /api/version`.
- **Option B — Manual Docker Web Service:**
  1. In the Render Dashboard, choose **New → Web Service** and connect `mmt20/dev-interview-qa`.
  2. Select **Runtime: Docker**, keep the default `./Dockerfile`, and set **Health Check Path** to `/api/version`.
  3. Render binds `PORT=10000` automatically, which the container `CMD` respects via `${PORT:-3000}`.

**Canonical URL & build metadata on Render:**

- Render injects `RENDER_EXTERNAL_URL`, `RENDER_GIT_COMMIT`, and `RENDER_GIT_BRANCH` automatically at build time.
- `SITE_CONFIG.baseUrl` uses `NEXT_PUBLIC_SITE_URL` first, then falls back to `RENDER_EXTERNAL_URL` (and Vercel's `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`). Set `NEXT_PUBLIC_SITE_URL` only when attaching a custom domain (and redeploy afterward).
- **Free tier note:** Render Free services spin down after 15 minutes of inactivity (~30–50s cold start on the next request). Upgrade to Starter for always-on hosting.
- **Post-deploy check:** Verify `https://<your-service>.onrender.com/api/version` returns build metadata with the real commit SHA and branch, confirm `/` redirects (`307`) to `/en`, and check browser DevTools Console for zero CSP violations on `/en`.

### Post-Deploy Verification

```bash
# 1. Health & build provenance endpoint
curl -fsS http://localhost:3000/api/version

# 2. Root redirect (expects HTTP 307 -> /en)
curl -fsSI http://localhost:3000/

# 3. Verify strict production CSP parity (no unsafe-inline / unsafe-eval in script-src)
pnpm test:csp-parity
```

## 2. Conditional Serverless Hosting (e.g., Vercel / Netlify)

Output file tracing runs **during** `next build`, before `scripts/generate-csp-hashes.ts` writes `.next/csp-hashes.json`. Serverless support is considered conditional until a host-specific post-trace packaging step ensures `.next/csp-hashes.json` is readable by `src/proxy.ts` at runtime and passes `pnpm test:csp-parity` against a live preview URL.

## 3. Publishing the `v0.1.0` Release on GitHub

1. Create an empty repository named `dev-interview-qa` under `https://github.com/mmt20`.
2. Verify the local remote (already configured) and push `main`:

   ```bash
   git remote -v
   git push -u origin main
   ```

3. Confirm the **CI** workflow (`.github/workflows/ci.yml`) turns green on `main`.
4. Open **Actions → Release → Run workflow**, enter `v0.1.0`, and run it.
   - Validates `v0.1.0` via `pnpm validate:release-version -- --target v0.1.0`.
   - Generates `CHANGELOG.md` via `git-cliff`.
   - Runs full pre-PR validation and opens the `chore(release): v0.1.0` PR.
5. Merge the Release PR into `main`, then create and push the authoritative annotated tag:

   ```bash
   git checkout main
   git pull origin main
   git tag -a v0.1.0 -m "chore(release): v0.1.0"
   git push origin v0.1.0
   ```

6. Pushing `v0.1.0` triggers the `publish-release` job to verify `CHANGELOG.md` and publish the GitHub Release automatically.
