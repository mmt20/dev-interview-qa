# Routing, i18n, Fallback & SEO Specification

## 1. Deployment Model

- **Primary target (guaranteed):** Standard Next.js Build-Time SSG (`next build`) deployed on Node.js / Docker (`next start` or `output: 'standalone'`).
- **Conditional target:** Traced serverless hosts (e.g., Vercel / Netlify) until live-verified via `BASE_URL=https://<preview-url> pnpm test:csp-parity`.
- **Not v1 target:** Full static export (`output: 'export'`).

## 2. Route Structure

- `/` → HTTP `307` redirect configured exclusively in `next.config.ts` `redirects()` to `/en` (no duplicate `(root)/page.tsx`).
- `src/app/[locale]/layout.tsx` is the single dynamic root layout (`dynamicParams = false`, `generateStaticParams() => [{ locale: 'en' }, { locale: 'ar' }]`), server-rendering `<html lang dir>`.
- Invalid top-level locales (e.g., `/fr`) return HTTP `404` + `noindex` via Next.js's built-in root 404 boundary.
- Unknown routes inside `/en/**` or `/ar/**` return HTTP `404` + `noindex` via `src/app/[locale]/not-found.tsx`.
- `GET /api/version` is a build-time static JSON route (`dynamic = 'force-static'`).

## 3. Translation Fallback Rules

When `/ar/<track>/<category>/<slug>` is requested and `ar.mdx` does not yet exist:

1. Stay on `/ar/<track>/<category>/<slug>` (no redirect to `/en/...`).
2. Keep Arabic UI chrome and `<html lang="ar" dir="rtl">`.
3. Render an accessible `role="status"` banner in Arabic clarifying the answer content is in English, with a direct "Translate on GitHub" link to `content/<track>/<category>/<slug>`.
4. Wrap the rendered English `<article>` in `lang="en" dir="ltr"`.
5. Preserve stable `meta.json` `id` and learner progress across locales.

## 4. SEO, Canonical, `hreflang`, and Sitemap Matrix

| Page State                           | `robots`               | `canonical`                                     | `hreflang`                          | In `sitemap.xml`? |
| ------------------------------------ | ---------------------- | ----------------------------------------------- | ----------------------------------- | ----------------- |
| `/en/...` (no `ar.mdx`)              | `index, follow`        | Self (`/en/...`)                                | `en`, `x-default` → `/en/...`       | Yes               |
| `/ar/...` fallback (no `ar.mdx`)     | `noindex, follow`      | Omitted (no conflicting cross-locale canonical) | Omitted                             | No                |
| `/en/...` (with `ar.mdx`)            | `index, follow`        | Self (`/en/...`)                                | `en`, `ar`, `x-default` → `/en/...` | Yes               |
| `/ar/...` translated (with `ar.mdx`) | `index, follow`        | Self (`/ar/...`)                                | `en`, `ar`, `x-default` → `/en/...` | Yes               |
| Invalid locale / unknown route       | HTTP `404` (`noindex`) | N/A                                             | N/A                                 | No                |

## 5. Translation Lifecycle

Adding `content/<track>/<category>/<slug>/ar.mdx` automatically flips the page on the next build: removes the fallback banner and `noindex`, enables Arabic metadata/OG image, sets self-referencing Arabic canonical, emits reciprocal `hreflang`, and adds `/ar/...` to `sitemap.xml`.
