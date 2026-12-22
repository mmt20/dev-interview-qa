# Contributing to `dev-interview-qa`

Thank you for contributing to `dev-interview-qa`! This project is an open-source, Git-first Next.js interview preparation platform covering **Frontend**, **Backend**, and **DevOps**.

## Prerequisites & Clean Setup

- **Node.js:** `>= 22.0.0`
- **Package manager:** Pinned **`pnpm@10.28.0`** via Corepack

```bash
corepack enable
pnpm install --frozen-lockfile
```

`pnpm install` runs the `"prepare": "husky"` script automatically and installs executable Git hooks under `.husky/`.

## Local Git Hooks vs. CI

We keep local Git hooks fast and avoid duplicating expensive full checks on every commit:

- **`.husky/pre-commit`**: Runs `pnpm exec lint-staged` on **staged files only**:
  - `*.{js,mjs,cjs,ts,tsx}` → `eslint --max-warnings=0` and `prettier --write`
  - `*.{json,css,yml,yaml,md,mdx}` → `prettier --write`
  - Does **not** run `tsc`, Vitest, Playwright, or `next build`.
- **`.husky/commit-msg`**: Runs `pnpm exec commitlint --edit "$1"` and rejects messages that do not follow [Conventional Commits](https://www.conventionalcommits.org/).
- **GitHub Actions CI**: Runs full `commitlint` (PR range & title), `pnpm format:check`, `pnpm lint`, `pnpm check:arch`, `pnpm typecheck`, `pnpm validate:content`, `pnpm test:unit`, `pnpm build` (with clean `git status --porcelain`), and `pnpm test:e2e`.

## Manual Verification Commands

```bash
pnpm format            # Format all supported files with Prettier
pnpm format:check      # Check formatting without modifying files
pnpm lint              # Run ESLint across the repo (--max-warnings=0)
pnpm typecheck         # Run TypeScript strict type checking
pnpm check:arch        # Verify 1 component/file and directory boundary rules
pnpm validate:content  # Validate root content/ schemas, MDX AST, SVGs, and links
pnpm test:unit         # Run Vitest unit tests
pnpm build             # Full explicit build chain (validate -> build-info -> search -> next build -> csp)
```

## Conventional Commits

All commits and PR titles must follow Conventional Commits:

- `feat(frontend): add event loop diagram` → triggers a **MINOR** release bump
- `fix(study): preserve RTL direction on Arabic banner` → triggers a **PATCH** release bump
- `perf(search): defer index fetch until palette opens` → triggers a **PATCH** release bump
- `refactor(flashcards): extract Leitner scheduler` → triggers a **PATCH** release bump
- `docs(readme): clarify Corepack setup` → triggers a **PATCH** release bump
- `feat!: change content meta schema to v2` (or `BREAKING CHANGE:` footer) → triggers a **MAJOR** release bump
- `chore`, `ci`, `build`, `test` → maintenance commits (excluded from changelog)

## Engineering & UI Standards

- **One React component per `.tsx` file** under `src/components/` and `src/features/` (narrow exception: atomic compound primitives sharing internal context in `src/components/ui/`).
- **Separate presentation from behavior/business logic:** keep `localStorage`, Leitner math, and normalization logic inside `hooks/`, `store/`, or `engine/`.
- **RSC-first:** add `'use client'` only on narrow interactive leaves; lazy-load heavy optional features (`CommandPalette`, `MermaidDiagram`, `BackupModal`) inside owning Client Components.
- **References live in `meta.json` only** (never duplicated inside `.mdx`).

## Licensing & Contributor Agreement

By submitting a Pull Request:

- Code, scripts, tooling, and UI contributions are licensed under the **MIT License** (`LICENSE`).
- Content, translations, explanations, and diagram contributions under `content/` are licensed under **CC BY 4.0** (`LICENSE-CONTENT`).
- You affirm that your contribution is your own original work, or that any third-party material is explicitly identified with a compatible license allowing redistribution and adaptation and recorded in `meta.json` (`thirdPartyAssets`) and `docs/THIRD_PARTY_LICENSES.md`.
- Note: **adding a link in `references` does not substitute for third-party licensing or redistribution permission.**
