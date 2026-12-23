# Changelog

All notable changes to `dev-interview-qa` will be documented in this file.

The format is based on [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/),
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html),
and this file is generated and maintained automatically by [`git-cliff`](https://git-cliff.org/)
during the release workflow.

## [0.1.0] - 2026-12-23

### Features

- **ui:** Add BrandMark SVG favicon and Apple touch icon
- **home:** Upgrade Contribute section into Open-Source Hub and refine Hero copy
- **scripts:** Implement external reference link checker with unit tests
- **build:** Add changelog version fallback, Render build IDs, and clean CSS warning
- **deploy:** Add Render Docker blueprint, dynamic port, and host URL fallbacks
- **progress:** Add local-first bookmarks, v2 migration, and saved questions page
- **flashcards:** Redesign study studio with 3D flip and detailed answers
- **study:** Upgrade track hub, category sidebar shell, and spaced card grids
- **ui:** Redesign DevInterview header, 4-column footer, and landing page
- **study:** Add category sidebar with level filter and refine question layout
- **ui:** Adopt shadcn/ui base-nova and upgrade study-flow UX
- **content:** Add Backend and DevOps seed packs with 8 signature diagrams
- **study:** Add progress store, Leitner flashcards, lazy search, and Mermaid/SVG renderers
- **routing:** Add SSG routes, Shiki MDX, localized SEO, OG cards, and interactive diagrams
- **content:** Add schemas, SVG sanitizer, validator, and 118 Frontend Q&As

### Bug Fixes

- **progress,seo:** Unify label builders and centralize flashcards/saved metadata
- **study,flashcards:** Fix copy errors, retryable details, and search i18n
- **config:** Lazy-load @next/bundle-analyzer only when ANALYZE=true
- **i18n:** Polish Arabic RTL header, badges, snapshots, and font rendering
- **ui:** Align Geist theme styling and resolve theme script hydration errors
- **csp:** Allow inline hydration scripts and styles in dev mode only

### Performance

- **ui:** Split Zod chunks, adopt native dialog/color-scheme, and separate UX hooks

### Refactoring

- **study:** Share StudySidebarDrawer shell and group sidebar labels
- **search,shared:** Split CommandPalette sections and extract SearchInput
- **question:** Decompose QuestionPage into _components and _lib modules
- **pages:** Standardize _components folders and extract hero/header sections
- **home:** Split HomePage into colocated section components
- **content,pages:** Extract page view-models, TrackIcon, and sidebar props
- **flashcards,diagrams:** Extract FlipCardFooter, breakdown, and canvas helpers
- **study:** Split list logic, share QuestionRowItem, and decompose QuestionPage
- **lib:** Centralize localized text, tag, record, and markdown path helpers
- **ui:** Use and enforce Tailwind v4 canonical CSS variable syntax

### Documentation

- **home,readme:** Refine Hero subtitle and README opening tagline
- **readme:** Enhance README with badges, live demo, architecture tree, and contributor guide


