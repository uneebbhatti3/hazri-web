@AGENTS.md

## Domains and flow

- One domain: `hazri.io` serves the marketing site and the product. There is no app subdomain and no per-school subdomain. `src/proxy.ts` does no host routing.
- Flow: `hazri.io` → `/signup` → `/verify` → `/onboarding` → `/dashboard`.
- Auth pages are top-level (`/login`, `/signup`, `/verify`, `/onboarding`, `/forgot-password`, `/reset-password`, `/invite`). Product pages live under `/dashboard/...`. The `(marketing)` and `(app)` route groups only separate layouts.
- Marketing links to the product are internal (`/signup`, `/login`). Absolute URLs come from `NEXT_PUBLIC_SITE_URL` via `siteConfig.url`.
- The session cookie is `HttpOnly`, `Secure`, `SameSite=Lax` and host-only on `hazri.io` (no `Domain` attribute).
- `/dashboard` is `noindex` and disallowed in `robots.txt`; the sitemap lists marketing pages only.

## Parallel work with worktrees

- One worktree is one feature slice. Rename the automatic branch: `git branch -m worktree-<name> feat/<name>` (CI rejects `worktree-*` branches). PRs target `integration`, never `main`.
- Per-worktree setup:
  1. `npm ci`.
  2. Create the worktree's own `.env.local` (it overrides `.env`):
     - `NEXT_PUBLIC_SITE_URL=http://localhost:<PORT>`
     - `NEXT_PUBLIC_API_URL` pointing at the staging API (`https://api.staging.hazri.io`, see `docs/deployment.md`).
  3. `npx next dev -p <PORT>`.
- Ports: 3101 for the first worktree, 3102 for the second, 3103 for the third, and so on.
- Shared files, to limit merge conflicts:
  - Add i18n keys only under your own feature's namespace in `messages/*.json`.
  - Add new product routes under `/dashboard/...`.
  - Name any new dependency in the PR description.
  - Never edit another slice's folders.
- Before opening a PR: run the full CI check (`npm run format:check && npm run lint && npm run typecheck && npm run build`), then `/review`.
- Never merge or deploy from a feature session.
