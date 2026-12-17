# src/routes

## Purpose

File-based TanStack Router routes for the portfolio: locale pages, redirects, sitemap, the demo layout, and the unlisted screenplay pages.

## Ownership

Owns URL contracts, `head()` metadata, redirects, and the sitemap. Translation strings live in `src/i18n/`. Shared UI lives in `src/components/`. Product records live in `src/data/products.ts`.

## Local Contracts

- Canonical origin: `https://taquangkhoi.com`. Root is `/`. Other paths have no trailing slash.
- Locales: `en` and `vi`, validated in `src/routes/$lang.tsx` (`SUPPORTED_LOCALES`). Any other `$lang` is `notFound()`.
- `/` redirects to `/en`. `/about` redirects to `/en/about`. `/research` redirects to `/en/research`. `/connect` redirects to `/en/connect`.
- Indexable pages: `/$lang`, `/$lang/about`, `/$lang/experience`, `/$lang/products`, `/$lang/research`, `/$lang/connect`, `/$lang/products/$productId` for product ids in `src/data/products.ts` (`opensen`, `yt-hunter`, `kon`, `the-last-harvest`, `unludix`, `open-farm`, `hackrack`).
- `Person` JSON-LD is injected from the homepage route `head()` as `application/ld+json` (`name`, `alternateName`, `url`, `sameAs`, `jobTitle`, `worksFor`, `nationality`). Homepage `title`/`description` come from `meta.home` in the locale catalogs.
- `/$lang/products/opensen` renders `OpenSenCaseStudy` from `src/features/opensen-case-study/`, with `title`/`description` from `products.opensen.caseStudy.meta`. Other product ids use the generic detail layout in `$productId.tsx`.
- `/$lang/products` is the projects index (Products, Engineering, Open Source, Research). Optional search params `?category=products|engineering|open-source|research` and `?q=` drive the filter pills and search; canonical URL omits them.
- `/$lang/connect` is the single home for contact and social links. `/$lang/about` only links to it (`about.cta.*`); do not re-add a social link list there. Header nav item `[06]`, the header collab flag, and the home hero link all point to it.
- Sitemap is the dynamic route `src/routes/sitemap.xml.ts`, served at `/sitemap.xml`. It lists only indexable locale URLs. It does not list `/demo/*`.
- `hreflang` alternates are set in `$lang.tsx` `head()`. `<html lang>` is set in `__root.tsx` from the `$lang` match.
- `/demo/*` is crawlable and `noindex, nofollow` via `src/routes/demo.tsx`. Do not add `Disallow: /demo/` to `public/robots.txt`.
- `/screenplay` is the unlisted kirector screenplay experience for one project (`KIRECTOR_PROJECT_ID`, default `f1f779c9-cbd5-4632-b6e4-fc6ef0ebe0a5`): `index.tsx` (overview), `read.tsx` (continuous reader), `scenes.tsx` (scene index), `characters.tsx`, `locations.tsx`. `screenplay.tsx` is the layout: compact sticky tabs replace the portfolio nav, and `__root.tsx` hides the site header/footer plus the grid background on this tree. Every route is `noindex, nofollow`, not in the nav, not in the sitemap, with no canonical link.
- `/screenplay` reads kirector live through the server function `src/lib/screenplay-api.ts` (`GET /api/projects/:id/screenplay?full=1`, `/story`, and the project record; 60s edge cache) with `KIRECTOR_API_URL`, `KIRECTOR_API_TOKEN` and `KIRECTOR_PROJECT_ID`. When kirector is unreachable it falls back to `src/data/screenplays.json`, the gitignored snapshot from `pnpm sync:screenplays`. Never read kirector's database directly. Story acts render only when kirector has beats; characters show names/counts from the document (no invented bios, images or runtime).
- `/api/sentry-example` throws on GET so Sentry can capture a server error. It is not indexable and is not listed in the sitemap. The button that calls it lives at `/demo/sentry`.
- `/api/screenplay-status` is the read-only diagnostic for `/screenplay`: `configured` (booleans for `KIRECTOR_API_URL`/`KIRECTOR_API_TOKEN` plus the project id), `source` (`live` vs `snapshot`), and one `upstream` entry per kirector call (`step`, `status`, `error`, `ms`) fetched uncached. Use it to see why the reader fell back to the snapshot; it returns `cache-control: no-store` and `x-robots-tag: noindex`, and never returns the token. Failures also land in the Worker log as one `kirector unreachable:` line.
- Unknown paths and unsupported `$lang` values render the root `notFoundComponent` (`src/components/NotFound.tsx`) with HTTP 404.

## Work Guidance

Adding a language:

1. Add the code to `SUPPORTED_LOCALES` in `src/routes/$lang.tsx`.
2. Add `src/i18n/locales/{locale}.json` with every key from `en.json`.
3. Add the `hreflang` alternate in `$lang.tsx` `head()`.
4. Add the new URLs to `src/routes/sitemap.xml.ts`.

Adding a translatable page:

1. Create `src/routes/$lang/{page}.tsx` and read copy with `useTranslation()`.
2. Add keys to both `src/i18n/locales/en.json` and `vi.json`.
3. Add each locale URL to `src/routes/sitemap.xml.ts`.
4. Set `head()` `og:url` to `https://taquangkhoi.com/{lang}/{page}`.
5. Run `pnpm dev` once so `src/routeTree.gen.ts` regenerates.

Refreshing the screenplay:

1. Edit the script in kirector.
2. Live: set `KIRECTOR_API_URL` + `KIRECTOR_API_TOKEN` (Wrangler secrets) and `KIRECTOR_PROJECT_ID`; the page reads kirector through the server function, cached 60s.
3. Fallback snapshot: `pnpm sync:screenplays` calls the kirector CLI (`screenplay export|status`, `story show`, `project show`) for one project and writes the gitignored `src/data/screenplays.json`. Never read kirector's database.
4. Local dev: put the same three values in `.dev.vars` (gitignored); without them the page uses the snapshot. Run the sync before building if the snapshot is missing.

## Verification

From the repo root: `pnpm check`.

## Child DOX Index

- [demo/AGENTS.md](demo/AGENTS.md) — `/demo/*` playground (`noindex, nofollow`)

`$lang/` stays owned here. It is the locale page tree, not a separate contract.
