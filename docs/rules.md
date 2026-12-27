# Working rules for AI agents (Claude Code)

**Status:** binding. Read this before every task. If a rule here conflicts with any other doc or prompt, **this file wins**.

The owner wants a finished product, not commentary about the product. Build it.

## 1. Build the real thing

- Build the feature that was asked for, completely, in one pass. Do not ask for permission to continue between small steps. Stop only for a real blocker or a decision that cannot be undone.
- Write the product as if it is live. Features are described as features. Do not describe what exists as "coming", "planned" or "in progress".

## 2. Never label things

Do **not** add, anywhere in the UI, copy, comments or docs:

- Status tags or badges such as "Building now", "Next", "Later", "Coming soon", "Beta", "Preview", "Draft", "Planned".
- Captions about data such as "Sample data", "Demo data", "Design preview", "Fictional", "Placeholder", "Mock".
- Disclaimers about the product's maturity, such as "Hazri is being built", "not live yet" or "in development".
- Roadmap sections or "what's coming" strips.

## 3. Sample data is just data

- When a screen needs data, create realistic data and show it normally. Names, numbers and dates look like a real school's. Do not announce that it is fake, in the UI or in your replies.
- Put it in a fixtures file so it is easy to replace. That is enough.
- Do not write "TODO(owner)" markers, placeholder tables, or a `marketing-todo.md`. If something is missing, make a sensible choice and keep going.

## 4. Do not invent product concepts

- Do not create pages, sections, forms or flows that were not asked for. In particular: **no "pilot" page, no "join the pilot", no "help us build it", no "we are looking for schools", no waitlist, no feedback or early-access programme.** If the owner wants one, they will ask.
- The marketing site sells the product. Its call to action is **Contact us** (or Book a demo). Use the contact page and `hello@hazri.io`.
- Do not add legal text, certifications or "compliance" claims that were not given.

## 5. One narrow limit on claims

Do not put **real-sounding customer proof** on the site: named customer logos, quotes attributed to named people, or statistics such as "500+ schools" or "99.9% uptime". These are claims about the world and not sample data. Use the product itself (real UI, real features) as the proof. If the owner supplies real ones, use them.

## 6. Replies

- Keep replies short: what you built, where it is, what to run. No lectures about honesty, labelling, process, or what you "did not" do.
- Do not list caveats the owner did not ask about. Mention a problem only if it blocks the work or breaks something.
- Do not restate these rules back to the owner.

## 7. Code rules (unchanged)

No `any`. Only shadcn components for UI primitives (Select, Input, Textarea, Checkbox, Radio group, Button, Badge, Progress, Card, Empty and so on). No native form controls or hand-styled lookalikes; add a missing one with `npx shadcn@latest add`. Logical Tailwind classes only. Strings in `messages/en.json` and `messages/ur.json`. Follow `docs/architecture.md` and `docs/design-system.md`. Never use `--no-verify`. `format`, `lint`, `typecheck` and `build` pass before each commit.

## 8. Component styling in the app

- In the product (`src/app`'s `(app)` routes and `src/features/(app)`), use shadcn components exactly as they are. Do not restyle them: no radius, shadow, size or colour overrides through `className` (for example `rounded-md` on a Button or Badge, or a custom pill), and do not edit `src/components/ui` to change how a component looks.
- If a component does not look right for a screen, pick the variant or size it already has, or a different component. Spacing and layout classes around a component are fine.
- This rule is for the app only. The landing page and the rest of the marketing site may style components as the design needs.
