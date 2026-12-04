# Hazri Web

Next.js frontend for Hazri, a multi-tenant school management platform. The API lives in the separate `hazri-api` repository.

**Stack:** Next.js (App Router), TypeScript (strict), Tailwind CSS, shadcn/ui, next-intl (English default, Urdu with RTL), TanStack Query, Axios, Zod and react-hook-form.

## Quick start

```bash
npm install
cp .env.example .env.local   # then adjust the API URL
npm run dev
```

Open http://localhost:3000 (English) and http://localhost:3000/ur (Urdu).

### First commit gotcha

The pre-commit hook blocks commits on `main`. For the very first commit of a new repository, bypass the hooks once:

```bash
git init -b main
git add -A
HUSKY=0 git commit -m "chore: initial commit"
git switch -c integration && git switch main   # create integration from main
git switch -c feat/first-task
```

After that, every change goes through a `feat/*` branch.

### Environment variables

| Variable                    | Purpose                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`       | Base URL of hazri-api                                                                                  |
| `NEXT_PUBLIC_APP_URL`       | This site's own URL. Only `https://hazri.io` is indexed by search engines                              |
| `NEXT_PUBLIC_LEADS_ENABLED` | `true` makes the pilot form post to `POST /v1/leads`. Off by default: the form offers an email instead |

## Scripts

| Command                | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Start the dev server                              |
| `npm run build`        | Production build                                  |
| `npm run lint`         | ESLint, zero warnings allowed                     |
| `npm run format`       | Prettier, write                                   |
| `npm run format:check` | Prettier, check only (used in CI)                 |
| `npm run typecheck`    | Generate route types, then `tsc --noEmit`         |
| `npm run api:types`    | Generate API types from the running API's OpenAPI |

## Documentation

Start at [`docs/README.md`](docs/README.md). Highlights:

- [`docs/prd.md`](docs/prd.md): product requirements and open decisions
- [`docs/trd.md`](docs/trd.md): architecture, tenancy, API and non-functional requirements
- [`docs/architecture.md`](docs/architecture.md): web folders, layering rule, Urdu/RTL rules
- [`docs/design-system.md`](docs/design-system.md), [`docs/accessibility.md`](docs/accessibility.md), [`docs/security.md`](docs/security.md), [`docs/deployment.md`](docs/deployment.md)
- [`docs/git-workflow.md`](docs/git-workflow.md): branches, merge strategy, hooks

## One-time GitHub setup

The repository is public, so rulesets are available on the free plan.

1. **Settings → Rules → Rulesets → New branch ruleset** for `integration`:
   - Target: `integration`
   - Restrict deletions, block force pushes
   - Require a pull request before merging (0 approvals is fine while you work solo)
   - Allowed merge methods: **Squash** only
   - Require status checks to pass: add **Quality** and **Branch flow**, and require branches to be up to date
2. A second ruleset for `main` with the same settings, but allowed merge method **Merge** only.
3. Merge the first PR before adding the required checks, so the check names exist (GitHub only lists checks that have run at least once).

## Vercel setup

1. Import the `hazri-web` repository. Production branch: `main`.
2. Domains: `hazri.io` -> production. Assign `staging.hazri.io` to the `integration` branch.
3. Environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`): set **Production** values for the live API and **Preview** values for the staging API. Preview must never point at the production database or API, and previews should stay private (see `docs/deployment.md`).
4. Deployments are gated by the merge rules: only code that passed the CI checks can reach `integration` or `main`.
5. Vercel's Hobby plan is for non-commercial use. A commercial product needs a paid plan.

## Not set up yet (add when needed)

Playwright tests in `e2e/` and the auth guard in `src/app/[locale]/(app)/layout.tsx`.
