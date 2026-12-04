# Git workflow

```
feat/* ──PR──> integration ──PR──> main
                (staging)        (production)
```

- Never commit directly to `main` or `integration` (a local hook blocks it, and GitHub rulesets enforce it).
- Branch names: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `test/`, `hotfix/`.
- Commit messages follow Conventional Commits: `feat: add login form`, `fix: correct RTL padding`.
- `feat/*` -> `integration`: **squash merge**.
- `integration` -> `main`: **merge commit** (never squash, or the two branches diverge).
- Hotfixes: `hotfix/*` -> `main`, then merge `main` back into `integration`.

## Local hooks

| Hook         | Runs                                                                         |
| ------------ | ---------------------------------------------------------------------------- |
| `pre-commit` | Blocks main/integration, then lint-staged (Prettier + ESLint, rejects `any`) |
| `commit-msg` | commitlint (Conventional Commits)                                            |
| `pre-push`   | `npm run typecheck`                                                          |

Hooks can be bypassed with `--no-verify`, so CI runs the same checks and is the real gate.
