@AGENTS.md

## Parallel work with worktrees

- One worktree is one feature slice. Rename the automatic branch: `git branch -m worktree-<name> feat/<name>` (CI rejects `worktree-*` branches). PRs target `integration`, never `main`.
- Per-worktree setup:
  1. `npm ci`.
  2. Create the worktree's own `.env.local` (it overrides `.env`):
     - `NEXT_PUBLIC_APP_URL=http://app.localhost:<PORT>`
     - `NEXT_PUBLIC_MARKETING_URL=http://localhost:<PORT>`
     - `NEXT_PUBLIC_API_URL` pointing at the staging API (`https://api.staging.hazri.io`, see `docs/deployment.md`).

     Once `src/proxy.ts` routes by hostname, it compares hostnames including the port, so a wrong port breaks host-based routing.

  3. `npx next dev -p <PORT>`.
- Ports: 3101 for the first worktree, 3102 for the second, 3103 for the third, and so on.
- Shared files, to limit merge conflicts:
  - Add i18n keys only under your own feature's namespace in `messages/*.json`.
  - Add only your own route to the app-route allowlist in `src/proxy.ts`.
  - Name any new dependency in the PR description.
  - Never edit another slice's folders.
- Before opening a PR: run the full CI check (`npm run format:check && npm run lint && npm run typecheck && npm run build`), then `/review`.
- Never merge or deploy from a feature session.
