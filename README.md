# DevInterview (`dev-interview-qa`)

[![Live Site](https://img.shields.io/badge/Live%20Site-Render-111111?style=flat-square&logo=render&logoColor=white)](https://dev-interview-qa.onrender.com/en)
[![CI](https://github.com/mmt20/dev-interview-qa/actions/workflows/ci.yml/badge.svg)](https://github.com/mmt20/dev-interview-qa/actions/workflows/ci.yml)
[![Link Check](https://github.com/mmt20/dev-interview-qa/actions/workflows/link-check.yml/badge.svg)](https://github.com/mmt20/dev-interview-qa/actions/workflows/link-check.yml)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-blue?style=flat-square)](./LICENSE)
[![Content License: CC BY 4.0](https://img.shields.io/badge/Content-CC%20BY%204.0-emerald?style=flat-square)](./LICENSE-CONTENT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](./CONTRIBUTING.md)

**100% free, open-source, Git-first technical interview preparation** covering **Frontend**, **Backend**, and **DevOps** — built with **Next.js 16 (Build-Time SSG)**, English-first with full **Arabic + RTL** reading support, zero database, zero login, and strict hash-based production CSP.

**Live Demo:** [English (`/en`)](https://dev-interview-qa.onrender.com/en) · [العربية (`/ar`)](https://dev-interview-qa.onrender.com/ar) · [Build Provenance (`/api/version`)](https://dev-interview-qa.onrender.com/api/version)

> **`v0.1.0` Snapshot:** **154 Q&As** · **118 Arabic translations** · **19 interactive diagrams** · **372 CSP-hashed static routes**

## Tracks & Content Matrix

| Track                                                             | Questions | Categories | Arabic (`ar.mdx`) | Interactive Diagrams |
| ----------------------------------------------------------------- | --------: | ---------: | ----------------: | -------------------: |
| **[Frontend](https://dev-interview-qa.onrender.com/en/frontend)** |       118 |         16 |               118 |                   11 |
| **[Backend](https://dev-interview-qa.onrender.com/en/backend)**   |        18 |          5 |                 0 |                    4 |
| **[DevOps](https://dev-interview-qa.onrender.com/en/devops)**     |        18 |          5 |                 0 |                    4 |
| **Total**                                                         |   **154** |     **26** |           **118** |               **19** |

_Untranslated Arabic routes render cleanly in English with a prominent contribution banner and are excluded from search indexing until an `ar.mdx` translation is contributed._

## Key Features

- **Interactive Visual Diagrams:** Step-by-step animated runtime and architecture walkthroughs, sanitized SVG scenes, and lazy-loaded Mermaid diagrams.
- **3D Flashcards Studio (`/[locale]/flashcards`):** Leitner spaced-repetition deck with `720ms` 3D flip animation, directional slide transitions, auto-loaded detailed explanations (from static `/md/` exports), Senior Insight, follow-up questions, keyboard shortcuts (`Space`, `1`, `2`, `←/→`), and live deck mastery breakdown.
- **Local-First Progress & Bookmarks (`v2`):** Mark questions learned, bookmark tricky questions for review, view everything in one place at **`/[locale]/saved`**, drill saved items via `/[locale]/flashcards?saved=1`, and export/import portable JSON backups (with automatic `v1 → v2` migration and dry-run merge/replace preview).
- **On-Demand Developer Search (`/` or `Ctrl+K`):** Fetches the locale search index strictly when opened, with Track, Level, and Diagram filters, recent searches, and quick jumps.
- **Bilingual EN / AR + RTL:** Server-rendered `lang` and `dir`, `IBM Plex Sans Arabic` typography, `<bdi>` isolation for embedded English snippets, and graceful fallbacks for untranslated routes.
- **Strict Production Security:** Zero `'unsafe-inline'` or `'unsafe-eval'` in production `script-src` — per-route SHA-256 CSP hashes are generated post-build via `parse5` into `.next/csp-hashes.json` and attached by Node.js `src/proxy.ts`.

## Architecture & Project Layout

```text
dev-interview-qa/
├── content/                  # Git-first Q&A source (tracks.json + co-located folders)
│   └── <track>/<category>/<slug>/
│       ├── meta.json         # ID, level, tags, order, diagrams manifest, references
│       ├── en.mdx            # Required English answer
│       ├── ar.mdx            # Optional Arabic RTL translation
│       └── diagrams/         # Interactive JSON specs, sanitized SVGs, or Mermaid files
├── src/
│   ├── app/[locale]/         # App Router SSG pages + colocated _components / _lib
│   ├── features/             # Domain modules (study, flashcards, progress, search, diagrams)
│   ├── lib/                  # Pure core logic (content, mdx, csp, i18n, seo, build-info)
│   ├── components/           # Shared layout, brand, and shadcn/ui primitives
│   ├── config/               # Site, GitHub, and locale configuration
│   ├── schemas/              # Zod v4 validation schemas
│   └── proxy.ts              # Runtime CSP hash header middleware (Node.js)
├── scripts/                  # Build, validation, CSP hash, and external link-check scripts
├── tests/                    # Vitest unit/axe tests & Playwright E2E / CSP parity suites
├── .github/                  # Parallel CI, release, link-check, Dependabot & templates
├── Dockerfile                # Multi-stage BuildKit production image (non-root nextjs user)
└── render.yaml               # Render.com Docker Blueprint
```

## How to Contribute

Contributions are welcome — whether you want to add a real-world interview question, translate an answer into Arabic, design an interactive diagram, or report a bug.

**Quick Links:**

- [Contributing Guide (`CONTRIBUTING.md`)](./CONTRIBUTING.md)
- [New Interview Question](https://github.com/mmt20/dev-interview-qa/issues/new?template=new-question.yml)
- [Translate to Arabic](https://github.com/mmt20/dev-interview-qa/issues/new?template=translation.yml)
- [Design or Improve a Diagram](https://github.com/mmt20/dev-interview-qa/issues/new?template=diagram.yml)
- [Report a Bug](https://github.com/mmt20/dev-interview-qa/issues/new?template=bug.yml)

### Add a Question, Translation, or Diagram in 3 Steps

1. **Create or update the co-located folder** under `content/<track>/<category>/<slug>/`:
   - `meta.json` — immutable ID (`fe-*`, `be-*`, `do-*`), `level`, `tags`, `order`, `diagrams`, and official `references`.
   - `en.mdx` — structured answer using allowed MDX components (`Callout`, `SeniorInsight`, `ComparisonTable`, `CodeGroup`, `FollowUps`, diagram components).
   - `ar.mdx` _(optional)_ — Arabic RTL translation with matching headings and code samples.
   - `diagrams/` _(optional)_ — interactive `.diagram.json`, sanitized `.svg`, or `.mmd` files declared in `meta.json`.
2. **Validate locally before committing:**

   ```bash
   pnpm validate:content
   pnpm test:unit
   ```

3. **Open a Pull Request** using a Conventional Commits title (e.g. `feat(backend): add consistent hashing Q&A` or `feat(ar): translate B-tree indexing`).

## Tech Stack

| Layer                | Choice                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Framework            | Next.js 16 (App Router, Build-Time SSG, Turbopack)                                                                  |
| UI                   | React 19, Tailwind CSS v4, shadcn/ui (`base-nova` / `@base-ui/react`), Lucide                                       |
| Content              | Git-first `content/` (co-located `meta.json`, `en.mdx`, optional `ar.mdx`, `diagrams/`), Zod v4                     |
| Syntax & Diagrams    | Shiki (`rehype-pretty-code`), declarative interactive diagrams, sanitized SVG, lazy Mermaid                         |
| Quality & Testing    | ESLint (`eslint-plugin-boundaries`), Prettier, Husky, `lint-staged`, `commitlint`, Vitest, `vitest-axe`, Playwright |
| Packaging & Releases | Node.js 22, pinned `pnpm@10.28.0`, Docker (BuildKit), GitHub Actions, Dependabot, `git-cliff`                       |

## Quickstart

Requires **Node.js `>= 22.0.0`** and pinned **`pnpm@10.28.0`** (via Corepack).

```bash
corepack enable
pnpm install --frozen-lockfile
cp .env.example .env.local # Optional: override NEXT_PUBLIC_SITE_URL or repo slug
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) (redirects to `/en`).

## Scripts

```bash
pnpm dev                               # Start Next.js dev server
pnpm lint                              # Run ESLint across the repo (--max-warnings=0)
pnpm format                            # Format files with Prettier
pnpm format:check                      # Verify formatting without modifying files
pnpm check:arch                        # Enforce 1 component/file and feature import boundaries
pnpm typecheck                         # Run next typegen && tsc --noEmit
pnpm validate:content                  # Validate content/ schemas, MDX AST, SVGs, and internal links
pnpm check:links                       # Audit external reference URLs in meta.json (HEAD -> GET + retry)
pnpm test:unit                         # Run Vitest unit & axe accessibility tests
pnpm build                             # Explicit SSG pipeline (validate -> build-info -> search -> md -> next build -> csp)
pnpm test:e2e                          # Run full Playwright suite (CSP parity, SEO fallback, diagrams, flashcards, search)
pnpm test:csp-parity                   # Run production CSP hash parity checks only
pnpm audit --prod --audit-level=high   # Audit production dependencies for high/critical advisories
```

## CI/CD, Docker & Deployment

### GitHub Actions Workflows

- **CI (`.github/workflows/ci.yml`)** — runs 3 parallel jobs on every PR (including title edits) and `main` push, with auto-cancel concurrency for superseded PR runs and Node 24 actions:
  - `quality`: Conventional Commits (`commitlint`), ESLint, Prettier, `check:arch`, `typecheck`, `validate:content`, Vitest unit/axe tests, and `pnpm audit --prod --audit-level=high`.
  - `build-and-e2e`: explicit `pnpm build`, clean tracked-file check, cached Playwright Chromium, and full E2E + CSP parity suite.
  - `docker-smoke`: builds the production Docker image with BuildKit, runs it on `PORT=10000`, and asserts `/api/version` commit SHA, `/` → `/en` HTTP `307`, and strict hash-based `script-src` CSP on `/en`.
- **Link Check (`.github/workflows/link-check.yml`)** — weekly Monday `06:00 UTC` external reference audit via `pnpm check:links` (plus manual dispatch).
- **Dependabot (`.github/dependabot.yml`)** — weekly grouped updates for `npm`, `github-actions`, and `docker`.
- **Release (`.github/workflows/release.yml`)** — SemVer release PRs with `git-cliff` changelogs and tag-triggered GitHub Releases (`v0.1.0`, `v1.0.0`, ...).

### Docker Compose

The `Dockerfile` uses BuildKit pnpm cache mounts, OCI metadata labels, a non-root `nextjs` user, and dynamic `${PORT:-3000}` binding. `docker-compose.yml` defaults to `init: true`, `no-new-privileges:true`, and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

```bash
docker compose up --build -d
curl -fsS http://localhost:3000/api/version
```

### Render.com Deployment

`render.yaml` provisions the production Docker web service with `/api/version` health checks, dynamic `PORT`, and automatic `RENDER_EXTERNAL_URL` / `RENDER_GIT_COMMIT` / `RENDER_GIT_BRANCH` metadata. See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for the full deployment and release guide.

## License & Provenance

- **Code, UI, & Tooling:** [MIT License](./LICENSE)
- **Original Content & Diagrams:** [CC BY 4.0](./LICENSE-CONTENT)
- **Third-Party Assets:** [docs/THIRD_PARTY_LICENSES.md](./docs/THIRD_PARTY_LICENSES.md)
- **Provenance Audit:** [docs/PROVENANCE_AUDIT.md](./docs/PROVENANCE_AUDIT.md)
