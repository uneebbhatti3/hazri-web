<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Hazri web: project conventions

- Read `docs/architecture.md` before adding code. Product and technical context is in `docs/prd.md` and `docs/trd.md`; follow `docs/design-system.md` and `docs/accessibility.md` for UI work. Features live in `src/features/<name>`; pages in `src/app` only compose them.
- Layering: component -> hook (TanStack Query) -> service (Axios) -> `lib/api/client.ts`. Components never call services directly.
- Never use `any`. Use `unknown` and narrow, or generated API types.
- Other code imports a feature only through `@/features/<name>`. Inside a feature use relative imports.
- Every user-facing string goes in `messages/en.json` and `messages/ur.json`. Use logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), never `ml-`, `mr-`, `left-`, `right-`.
- Import `Link`, `useRouter`, `usePathname` and `redirect` from `@/i18n/navigation`, not from `next/link` or `next/navigation`.
- Brand name comes from `src/config/site.ts`.
- Public website copy never says or hints that the product is under development. No "help us build it", "join the pilot", "building now", "next", "later", "coming soon", "not released yet", "draft", "design preview", status chips or roadmaps. Do not add pilot or early-access pages. Describe only what the product does, in the present tense. Leave a feature, page or fact off the site until it is ready (hide whole pages behind a flag in `src/config/site.ts`). The call to action is "Contact us".
- Removing status labels does not permit invented proof: no made-up numbers, testimonials, certifications, prices or legal text.
