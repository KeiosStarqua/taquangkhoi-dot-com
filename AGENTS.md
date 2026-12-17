# DOX framework

- DOX is highly performant AGENTS.md hierarchy installed here
- Agent must follow DOX instructions across any edits

## Core Contract

- AGENTS.md files are binding work contracts for their subtrees
- Work products, source materials, instructions, records, assets, and durable docs must stay understandable from the nearest applicable AGENTS.md plus every parent AGENTS.md above it

## Read Before Editing

1. Read the root AGENTS.md
2. Identify every file or folder you expect to touch
3. Walk from the repository root to each target path
4. Read every AGENTS.md found along each route
5. If a parent AGENTS.md lists a child AGENTS.md whose scope contains the path, read that child and continue from there
6. Use the nearest AGENTS.md as the local contract and parent docs for repo-wide rules
7. If docs conflict, the closer doc controls local work details, but no child doc may weaken DOX

Do not rely on memory. Re-read the applicable DOX chain in the current session before editing.

## Update After Editing

Every meaningful change requires a DOX pass before the task is done.

Update the closest owning AGENTS.md when a change affects:

- purpose, scope, ownership, or responsibilities
- durable structure, contracts, workflows, or operating rules
- required inputs, outputs, permissions, constraints, side effects, or artifacts
- user preferences about behavior, communication, process, organization, or quality
- AGENTS.md creation, deletion, move, rename, or index contents

Update parent docs when parent-level structure, ownership, workflow, or child index changes. Update child docs when parent changes alter local rules. Remove stale or contradictory text immediately. Small edits that do not change behavior or contracts may leave docs unchanged, but the DOX pass still must happen.

## Hierarchy

- Root AGENTS.md is the DOX rail: project-wide instructions, global preferences, durable workflow rules, and the top-level Child DOX Index
- Child AGENTS.md files own domain-specific instructions and their own Child DOX Index
- Each parent explains what its direct children cover and what stays owned by the parent
- The closer a doc is to the work, the more specific and practical it must be

## Child Doc Shape

- Create a child AGENTS.md when a folder becomes a durable boundary with its own purpose, rules, responsibilities, workflow, materials, or quality standards
- Work Guidance must reflect the current standards of the project or user instructions; if there are no specific standards or instructions yet, leave it empty
- Verification must reflect an existing check; if no verification framework exists yet, leave it empty and update it when one exists

Default section order:
- Purpose
- Ownership
- Local Contracts
- Work Guidance
- Verification
- Child DOX Index

## Style

- Keep docs concise, current, and operational
- Document stable contracts, not diary entries
- Put broad rules in parent docs and concrete details in child docs
- Prefer direct bullets with explicit names
- Do not duplicate rules across many files unless each scope needs a local version
- Delete stale notes instead of explaining history
- Trim obvious statements, repeated rules, misplaced detail, and warnings for risks that no longer exist

## Closeout

1. Re-check changed paths against the DOX chain
2. Update nearest owning docs and any affected parents or children
3. Refresh every affected Child DOX Index
4. Remove stale or contradictory text
5. Run existing verification when relevant
6. Report any docs intentionally left unchanged and why

## User Preferences

When the user requests a durable behavior change, record it here or in the relevant child AGENTS.md

### Project

- Site: personal portfolio for Tạ Quang Khôi (alias Keios Starqua)
- Canonical domain: `https://taquangkhoi.com` (pages use `/` for root; no trailing slash elsewhere)
- Repo: `taquangkhoi.github.io`
- Deploy: Cloudflare Workers, `just deploy` (or `pnpm run deploy`; `wrangler.jsonc`, worker `taquangkhoi-profile-page`)
- Live app is `src/`. `legacy/` and `archive/` are historical and are not the deployed app

### Tooling

- Package manager: `pnpm` only. Never `npm` or `npx`. Use `pnpm add` / `pnpm run`. `bunx` is allowed for a one-off binary
- Error monitoring: Sentry (`@sentry/tanstackstart-react` and `@sentry/cloudflare`). Source map upload reads `SENTRY_AUTH_TOKEN` at build time. Do not commit the token. Workers cannot load `instrument.server.mjs` with Node `--import`; server init lives in `src/server.ts`.
- Linter and formatter: Biome (`biome.json`). Run `pnpm check` before committing. Do not configure ESLint or Prettier
- TypeScript strict. No `any` without a comment. Use `as const` for literal types
- Styling: Tailwind v4 utility classes only. No CSS modules. No inline `style={}` except dynamic values
- New shadcn components: `pnpm dlx shadcn@latest add <component>`
- Meta tags: TanStack Router `head()` on the route. Do not add `react-helmet` or another head library
- After adding or renaming route files, run `pnpm dev` once so `src/routeTree.gen.ts` regenerates
- Tests: Vitest via `pnpm test`. Config is `vitest.config.ts`, separate from the Cloudflare Vite config.
- Screenplays on `/screenplay` are read live from the kirector API (`KIRECTOR_API_URL`, `KIRECTOR_API_TOKEN` as Wrangler secrets; `KIRECTOR_PROJECT_ID` in `wrangler.jsonc` vars) with a 60s edge cache, and fall back to the gitignored `src/data/screenplays.json` snapshot exported by `pnpm sync:screenplays`. Never read kirector's database directly. `noindex` is not access control: gate the route with Cloudflare Access if the script must not be public.
- Git dependencies are pinned to a commit SHA. If one needs a build script (`prepare`), allow that exact tarball URL in `pnpm-workspace.yaml` `allowBuilds` (as done for `ascii.rest`). `latest` specifiers mean any lockfile write can bump TanStack packages; review the `pnpm-lock.yaml` diff after adding a dependency.

### Architecture Principles

Code follows **Clean Architecture**: dependencies point inward (entities → use cases → adapters → frameworks). Business rules never depend on UI, DB, or framework details.

#### SOLID

- **S**: One reason to change per module
- **O**: Extend behavior with new types, not edits to stable code
- **L**: Subtypes must honor base contracts
- **I**: Small, role-specific interfaces
- **D**: Inner layers depend on abstractions, not concrete frameworks

#### Frontend: feature layer

The app is organized by role under `src/` (`routes/`, `components/`, `lib/`, `hooks/`, `data/`, `i18n/`). A new user-facing capability that owns its UI, state, and API glue goes in `src/features/<name>/` (`components/`, `hooks/`, `api/`, `types/`) and exports only its public surface from `index.ts`. Features may import `src/lib/` and shared components. Those shared modules never import features. Do not deep-import another feature's internals.

#### Deep modules

Prefer modules with **simple interfaces and substantial hidden complexity**. Avoid shallow pass-through wrappers. Split only when a module hides real complexity — not to hit arbitrary file-size limits.

#### Design patterns

Use GoF patterns when they match a recurring problem — not for decoration. Catalog: https://refactoring.guru/design-patterns/catalog

## Child DOX Index

- [src/AGENTS.md](src/AGENTS.md) — TanStack Start app (routes, UI, locale catalogs)
- [public/AGENTS.md](public/AGENTS.md) — files served as static assets, including the legacy mirror
- [legacy/AGENTS.md](legacy/AGENTS.md) — in-repo twin of the old static site
- [archive/AGENTS.md](archive/AGENTS.md) — frozen early experiments

Repo-wide tooling, deploy, and architecture stay here. Route and SEO contracts stay in `src/routes/`. Visual rules stay in `DESIGN.md` and `src/components/`. `.github/` (one Junie workflow) and root notes such as `openfarm-detail-techstack.md` are not separate DOX boundaries.
