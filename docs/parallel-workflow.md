# Parallel work with worktrees

Run several Claude Code sessions at once, each in its own git worktree under `.claude/worktrees/`, each building one feature slice. The rules every session follows are in `CLAUDE.md` ("Parallel work with worktrees").

## Launch

New worktrees branch from whatever the main checkout has checked out (`worktree.baseRef: head`). So start from an up-to-date `integration`:

```sh
git switch integration && git pull
```

Then open one terminal per slice, in the main checkout:

| Terminal | Command                     | Port |
| -------- | --------------------------- | ---- |
| 1        | `claude -w marketing-pages` | 3101 |
| 2        | `claude -w auth-screens`    | 3102 |
| 3        | `claude -w app-shell`       | 3103 |

Each new worktree gets a copy of `.env` (from `.worktreeinclude`). These settings only reach new worktrees after this setup is merged into `integration`.

## First message for each session

> Read CLAUDE.md and docs/design-system.md. Set up this worktree as CLAUDE.md describes: rename the branch to feat/<slice>, run npm ci, create .env.local and start the dev server on the next free port (<PORT>). Then run /autoplan for this slice: <one-paragraph description of the slice>. Wait for my approval before building. When done, run the full CI check until it passes, then /review. Do not merge anything.

## Merge routine

1. Merge PRs into `integration` one at a time (squash merge, see `docs/git-workflow.md`).
2. After each merge, in every other worktree:
   ```sh
   git fetch && git rebase origin/integration
   ```
   If that branch already has an open PR, update it with `git push --force-with-lease`.
3. Expect conflicts in:
   - the i18n message files: `messages/en.json`, `messages/ur.json`
   - the app-route allowlist in `src/proxy.ts`
   - the navigation config: `src/components/layout/navigation.ts`
   - `package.json` and `package-lock.json`

## Cleanup

```sh
git worktree list
git worktree remove <path>   # for leftovers whose branch is merged
```

## Vercel previews

Preview URLs match neither production hostname, so `src/proxy.ts` serves everything there without host redirects. (The proxy does not route by hostname yet; this applies once it does.)
