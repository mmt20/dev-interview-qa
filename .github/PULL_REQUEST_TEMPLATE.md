## Summary

<!-- Briefly describe what this PR changes and why. -->

## Type of Change

- [ ] New Q&A question(s)
- [ ] Translation (`ar.mdx`)
- [ ] Diagram (`.diagram.json`, `.svg`, or `.mmd`)
- [ ] Feature / bug fix / refactor (code)
- [ ] Docs / CI / tooling

## Architecture & Quality Checklist

- [ ] PR title and commits follow **Conventional Commits**.
- [ ] One React component per `.tsx` file (except atomic compound primitives in `src/components/ui/`).
- [ ] `src/components/ui/` primitives have zero imports from `src/features/` or business logic.
- [ ] Business logic and `localStorage` access stay in `hooks/`, `store/`, or `engine/` (not presentation components).
- [ ] Heavy optional features (`CommandPalette`, `MermaidDiagram`, `BackupModal`) are lazy-loaded inside Client Components.
- [ ] References (if any) are placed in `meta.json` only — not duplicated in `.mdx`.

## Licensing Attestation

- [ ] Code changes are contributed under the **MIT License** (`LICENSE`).
- [ ] Content, translation, and diagram changes are contributed under **CC BY 4.0** (`LICENSE-CONTENT`).
- [ ] This submission is my own original work, or any third-party material carries a compatible license recorded in `meta.json` (`thirdPartyAssets`) and `docs/THIRD_PARTY_LICENSES.md`.
