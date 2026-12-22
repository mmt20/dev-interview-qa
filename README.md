# dev-interview-qa

An open-source, Git-first Next.js technical interview preparation platform covering **Frontend**, **Backend**, and **DevOps** — English-first with Arabic + RTL support and graceful fallback.

> **Status:** Phase 0 (Bootstrap, Tooling & Licensing) complete. Content migration (Phase 1) and feature phases follow separately.

## Quickstart

Requires **Node.js `>= 22.0.0`** and pinned **`pnpm@10.28.0`** (via Corepack).

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

## Production Build

`pnpm build` runs the explicit single-pass pipeline (no implicit `prebuild`/`postbuild` hooks):

```bash
pnpm build
# Runs: validate:content -> generate:build-info -> generate:search -> next build -> generate:csp
```

- Build metadata is written to gitignored `.build/build-info.json` and exposed via static `GET /api/version` and the footer without modifying `package.json`, creating tags, or committing files.
- Per-route SHA-256 CSP hashes (including keyed `notFound.{root,en,ar}`) are extracted via `parse5` into `.next/csp-hashes.json` and attached at runtime by Node.js `src/proxy.ts` with zero `'unsafe-inline'` or `'unsafe-eval'` in production `script-src`.

## License

- **Code:** [MIT License](./LICENSE)
- **Original Content & Diagrams:** [CC BY 4.0](./LICENSE-CONTENT)
- **Third-Party Assets:** [docs/THIRD_PARTY_LICENSES.md](./docs/THIRD_PARTY_LICENSES.md)
