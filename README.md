# DevInterview (`dev-interview-qa`)

An open-source, Git-first technical interview preparation platform built with **Next.js 16**, covering **Frontend**, **Backend**, and **DevOps** — English-first with full **Arabic + RTL** reading support and strict hash-based production CSP.

> **Release:** Ready for **`v0.1.0`** public launch — **154 Q&As** · **118 Arabic translations** · **19 interactive diagrams** · **372 CSP-hashed static routes**.

## Highlights

- **154 Curated Technical Q&As:**
  - **Frontend:** 118 questions across 16 categories (118/118 Arabic translations + 11 interactive diagrams).
  - **Backend:** 18 seed questions across 5 categories (4 interactive diagrams, authoritative references).
  - **DevOps:** 18 seed questions across 5 categories (4 interactive diagrams, authoritative references).
- **Interactive Visual Diagrams:** Step-by-step animated runtime/architecture walkthroughs, sanitized SVG scenes, and lazy-loaded Mermaid diagrams.
- **3D Flashcards Studio (`/[locale]/flashcards`):** Leitner spaced-repetition deck with `720ms` 3D flip animation, directional slide transitions, auto-loaded detailed explanations (from static `/md/` files), Senior Insight, follow-up questions, keyboard shortcuts (`Space`, `1`, `2`, `←/→`), and live deck mastery breakdown.
- **Local-First Progress & Bookmarks (`v2`):** Mark questions learned, bookmark tricky questions for review, view everything in one place at **`/[locale]/saved`**, drill saved items via `/[locale]/flashcards?saved=1`, and export/import portable JSON backups (with automatic `v1 → v2` migration and dry-run merge/replace preview).
- **On-Demand Developer Search (`/` or `Ctrl+K`):** Fetches the locale search index strictly when opened, with Track/Level/Diagram filters, recent searches, and quick jumps.
- **Bilingual EN / AR + RTL:** Server-rendered `lang` and `dir`, `IBM Plex Sans Arabic` typography, `<bdi>` isolation for embedded English snippets, and non-indexable graceful English fallbacks for untranslated Arabic routes.
- **Security & Build-Time SSG:** Zero database, zero auth, zero `'unsafe-inline'` or `'unsafe-eval'` in production `script-src` — per-route SHA-256 CSP hashes are generated post-build via `parse5` into `.next/csp-hashes.json` and attached by Node.js `src/proxy.ts`.

## Tech Stack

| Layer                | Choice                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Framework            | Next.js 16 (App Router, Build-Time SSG, Turbopack)                                                                  |
| UI                   | React 19, Tailwind CSS v4, shadcn/ui (`base-nova` / `@base-ui/react`), Lucide                                       |
| Content              | Git-first `content/` (co-located `meta.json`, `en.mdx`, optional `ar.mdx`, `diagrams/`), Zod v4                     |
| Syntax & Diagrams    | Shiki (`rehype-pretty-code`), declarative interactive diagrams, sanitized SVG, lazy Mermaid                         |
| Quality & Testing    | ESLint (`eslint-plugin-boundaries`), Prettier, Husky, `lint-staged`, `commitlint`, Vitest, `vitest-axe`, Playwright |
| Packaging & Releases | Node.js 22, pinned `pnpm@10.28.0`, Docker, GitHub Actions, `git-cliff`                                              |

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
pnpm dev                     # Start Next.js dev server
pnpm lint                    # Run ESLint across the repo (--max-warnings=0)
pnpm format                  # Format files with Prettier
pnpm format:check            # Verify formatting without modifying files
pnpm check:arch              # Enforce 1 component/file and feature import boundaries
pnpm typecheck               # Run next typegen && tsc --noEmit
pnpm validate:content        # Validate content/ schemas, MDX AST, SVGs, and internal links
pnpm test:unit               # Run Vitest unit & axe accessibility tests
pnpm build                   # Full explicit SSG pipeline (validate -> build-info -> search -> md -> next build -> csp)
pnpm test:e2e                # Run full Playwright suite (including CSP parity & overflow checks)
pnpm test:csp-parity         # Run production CSP hash parity checks only
```

## Production Build & Docker

`pnpm build` executes the explicit single-pass pipeline (no implicit `prebuild`/`postbuild` hooks):

```text
validate-content -> generate-build-info -> generate-search-index -> generate-markdown -> next build -> generate-csp-hashes
```

Run with **Docker Compose**:

```bash
docker compose up --build -d
curl http://localhost:3000/api/version
```

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for full deployment, environment variables, CSP parity checks, and the automated `v0.1.0` / `v1.0.0` GitHub Release process.

## Contributing & Releases

- Contributor guide & Git hooks: [CONTRIBUTING.md](./CONTRIBUTING.md)
- Provenance audit: [docs/PROVENANCE_AUDIT.md](./docs/PROVENANCE_AUDIT.md)
- Releases use Conventional Commits, GitHub Actions (`release.yml`), annotated SemVer Git tags (`v0.1.0`, `v1.0.0`, ...), and `git-cliff` changelogs without modifying `package.json`.

## License

- **Code, UI, & Tooling:** [MIT License](./LICENSE)
- **Original Content & Diagrams:** [CC BY 4.0](./LICENSE-CONTENT)
- **Third-Party Assets:** [docs/THIRD_PARTY_LICENSES.md](./docs/THIRD_PARTY_LICENSES.md)
