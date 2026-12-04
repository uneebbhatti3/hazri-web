# Claude Code prompt: build the Hazri marketing website

**How to use this file**

1. Open Claude Code at the root of the `hazri-web` repository and start it in **plan mode**.
2. Create the branch first: `git switch -c feat/marketing-site` (the hooks block work on `main` and `integration`).
3. Paste everything below the line into Claude Code.
4. It will read the repo, propose a plan and **wait for your approval**, then build in phases and stop after each one so you can review.

---

# TASK

You are building the public marketing website for **Hazri**, a multi-tenant school management SaaS (hazri.io), inside the existing `hazri-web` Next.js repository. It must be a **multi-page, bilingual (English default, Urdu with full RTL), distinctive and honest** website, not a template.

The owner has rejected generic school-software sites. Quality bar: a site a designer would be proud of, that a school principal in Lahore understands in five seconds, and that a teacher on a mid-range Android phone can use comfortably.

## 0. How to work

1. **Read first, then plan, then wait.** Do not write code until the owner approves your plan (section 12, phase 0).
2. Work in the phases in section 12. **Stop at the end of each phase**, report with screenshots and the checklist, and wait for the go-ahead.
3. Use the connected MCP servers:
   - **shadcn MCP** for UI primitives. Install only what you use.
   - **Playwright MCP** to look at your own work in a real browser, in both languages and at several widths. You must visually verify every page. Do not claim a page looks right without looking.
   - **21st.dev MCP** only for _inspiration on small interactive primitives_ (for example a segmented control or an accordion). Never paste its hero, pricing, feature-grid or testimonial blocks. Everything you take is rewritten to our tokens, RTL rules and accessibility rules.
4. Obey the repository's own rules (section 8). If anything in this prompt conflicts with `AGENTS.md` or the files in `docs/`, stop and ask.
5. Ask me before adding any dependency not listed in section 8.

## 1. Read these first (mandatory)

- `AGENTS.md` and `CLAUDE.md`: this is a **new Next.js version (16.5)** with Cache Components. It differs from what you remember. Read the relevant guides in `node_modules/next/dist/docs/` (at least: proxy, internationalization, Cache Components, metadata and `sitemap`/`robots`, `opengraph-image`, fonts) **before** writing code.
- `docs/prd.md` (sections 1 to 8: the product, the users and what is and is not built)
- `docs/design-system.md` (tokens, type, motion, iconography, content rules, Urdu glossary)
- `docs/accessibility.md` (WCAG 2.2 AA and RTL rules; the definition of done applies to every page)
- `docs/architecture.md` and `docs/git-workflow.md`
- `docs/security.md` sections 1, 7 and 11 (so the public Security page is truthful)
- Existing code: `src/app/[locale]/`, `src/i18n/`, `src/config/`, `src/components/layout/language-switcher.tsx`, `src/styles/globals.css`, `messages/en.json`, `messages/ur.json`, `eslint.config.mjs`

## 2. Product truth and honesty rules (non-negotiable)

Hazri is **not live yet**. It is being built with pilot schools. The website must never pretend otherwise.

**Allowed to describe as "Building now" (Phase 1):** sign-up and school setup, classes and sections, roles and permissions, students and guardians, staff directory, **attendance**, basic timetable, **fees as an append-only ledger**, notices, read-only views for parents and students, English and Urdu.

**Must be labelled "Next" (Phase 2):** exams and report cards, homework, study material, lesson plans, notifications, reports.

**Must be labelled "Later" (Phase 3 and beyond):** online exams, transcripts, library, HR and leave, chat, the mobile app, online payments (JazzCash, Easypaisa, bank integration), SMS and WhatsApp messaging.

Hard rules:

- **No invented proof.** No customer counts, school counts, student counts, uptime figures, ratings, awards, certifications, testimonials, customer logos, press mentions or "No. 1 / best / leading" claims. None of these exist.
- **No fake product screenshots.** Show product UI only as **interactive or static previews built in code**, always captioned **"Design preview, sample data"** (translated). Sample names must be obviously fictional.
- **Security and privacy claims** may only restate commitments from `docs/security.md`, phrased as design principles ("is designed so that…", "will…"), never as audited facts.
- **Pricing is undecided.** Build the pricing page but keep it hidden behind a config flag (section 5).
- **Legal pages:** create the structure only. Do not invent legal terms.
- **Every placeholder** that needs an owner decision is marked in code as `TODO(owner): …` and listed in `docs/marketing-todo.md` (one table: location, what is needed, who decides). Missing facts are placeholders, never guesses.

## 3. Audience and positioning

- **Primary buyers:** principals and owners of small and mid-sized private schools in Pakistan (starting with Lahore).
- **Daily users:** teachers, accounts clerks, then parents. Many are on phones, some read Urdu more comfortably than English.
- **Core idea:** Hazri starts where the school day starts, with **attendance** (the name is the Urdu word for it), and builds outward: fees you can trust, notices, and parents who are informed.
- **Tone:** plain, warm, specific, respectful. Short sentences. Say what the product does, not how wonderful it is. No buzzwords ("seamless", "cutting-edge", "all-in-one", "empower", "revolutionise", "next-gen").
- **Primary call to action everywhere:** **Join the pilot** (links to `/pilot`). Secondary: see how it works. "Log in" exists for returning users and links to the app.

## 4. What generic looks like (do not do this)

We reviewed three Pakistani school-software sites (eSchool, Our School Software, CampusNave). They share these problems. **Avoid every one of them:**

1. The same template: hero, logo strip, grid of 8 to 20 identical module cards, stats counters, "Why choose us", testimonial carousel, pricing cards, closing CTA.
2. Unsupported superlatives and statistics (for example "No. 1", "1,200+ schools", "99.9% uptime", a rating out of five) with no source, and stats counters that render as "0+".
3. The same logo strip repeated, and truncated testimonials.
4. Every section using the same eyebrow label + large heading + subtitle + "Learn more →" pattern.
5. Abstract module names and interchangeable benefit words (Reliability, Scalability, Innovation).
6. Dashboard screenshots floating on gradients; stock photos of smiling children; 3D blobs; purple or blue gradients; emoji as icons; icons in rounded squares as a feature grid.
7. Identical pricing cards with a "Most popular" badge.
8. Stale details (wrong copyright year) and missing spaces in headings: proofread everything.

## 5. Sitemap (all pages exist in `en` and `ur`)

| Route                  | Purpose                                                                                            | Nav               |
| ---------------------- | -------------------------------------------------------------------------------------------------- | ----------------- |
| `/`                    | Home: the idea in one scroll, ends in the pilot invitation                                         | Logo              |
| `/features`            | Everything Hazri does, with honest status per module                                               | Product           |
| `/features/attendance` | Flagship deep dive with a working register preview                                                 | Product           |
| `/features/fees`       | The ledger principle, with a working ledger preview                                                | Product           |
| `/for/principals`      | The owner's and principal's view of the school                                                     | Who it's for      |
| `/for/teachers`        | The teacher's day                                                                                  | Who it's for      |
| `/for/parents`         | What parents and students see                                                                      | Who it's for      |
| `/pilot`               | **Main conversion page:** join the pilot, request a demo                                           | Primary button    |
| `/security`            | How data is kept separate and protected, in plain language                                         | Header and footer |
| `/about`               | Why Hazri exists, the name, the team (placeholders)                                                | Footer            |
| `/pricing`             | Built but **hidden** behind `siteFlags.pricingPublished = false`: not in nav or sitemap, `noindex` | Hidden            |
| `/privacy`, `/terms`   | Structure and table of contents only, clearly marked draft                                         | Footer            |
| 404 and error pages    | On-brand and helpful                                                                               | n/a               |

Navigation: header with logo, **Product** (menu: Attendance, Fees, All features), **Who it's for** (menu: Principals, Teachers, Parents), **Security**, language switcher (**English | اردو**), **Log in**, and the **Join the pilot** button. On mobile everything moves into an accessible full-height sheet. Footer: product, audiences, company, legal, contact emails (`hello@hazri.io`, `security@hazri.io`), language, and an honest status line ("Hazri is being built with pilot schools").

Put the flags and contact details in `src/config/site.ts`. WhatsApp number and any social links are `TODO(owner)` placeholders.

## 6. Art direction: "The Register"

**Concept.** Hazri is named after the school register, the thing every student recognises. The whole site borrows the _logic_ of a register (ruled lines, columns, roll numbers, ticks) and renders it precisely, modernly and with warmth. It should feel like a beautifully printed register that happens to be alive. It must **not** look like a skeuomorphic notebook gimmick: restraint and precision matter more than decoration.

**Layout language**

- Editorial, asymmetric, generous whitespace, strong grid. Sections differ in shape from one another; no two consecutive sections use the same layout.
- Section markers borrow register columns ("No. 01", "Roll", "Status") as small, quiet labels. Use them sparingly and never as a repeated eyebrow on every section.
- Fine ruled lines (CSS only) as structure and rhythm, not as wallpaper.
- Large type does the heavy lifting. Imagery is built from the product itself and from simple SVG.

**Signature elements (build these; they are the identity)**

1. **The tick.** A hand-drawn-feeling check mark in SVG that draws itself (stroke animation), used as the logo's i-dot, in status marks, and as a bullet. Absent has its own distinct mark (a different shape, not just a different colour).
2. **The live register.** A ruled-paper component in the hero: roll numbers, names, and Present, Absent, Late and Leave states. On load it ticks students present one by one, marks one absent, and updates a live count. Visitors can then click the statuses themselves. It is a real accessible control (radio groups per row), with a Reset button. See section 9.
3. **The ledger.** On the fees page, an append-only list where corrections are new lines (a reversal and a re-entry), never edits. Visitors can trigger a "fix a mistake" action and watch the history grow while the balance stays correct.
4. **The Urdu showpiece.** Urdu is a feature, not a footnote. Use **Noto Nastaliq Urdu** for large Urdu display headings and show the same register in both languages side by side on the home page.
5. **The phone.** A restrained CSS-built phone frame (no photos) showing the parent view.
6. **The wordmark.** A text-based "Hazri" wordmark where the dot of the _i_ is the tick. Provide it as a reusable `Logo` component (inline SVG plus real text, with an accessible name). The brand identity is not final, so keep it easy to swap.

**Colour (extend the tokens in `docs/design-system.md`; do not replace them)**

- A warm **paper** surface (suggested `#FBF8F1`) as the marketing background, **ink** for text (existing `foreground`), **teal** (existing `primary`) as the single strong colour, status colours from the existing tokens, and one **decorative marigold** (suggested `#E8A838`) used only for non-text shapes, underlines and highlights.
- Compute contrast for every new text pair and every UI pair and keep the results in the pull request notes. Text needs 4.5:1, UI and focus 3:1. Marigold carries no text.
- Light theme only for now. The current `prefers-color-scheme: dark` rule in `globals.css` must be replaced by the design-system token setup (as part of the shadcn init) so the site never half-switches to dark.

**Typography**

- Keep **Geist** (Latin UI and body) and **Noto Naskh Arabic** (Urdu body).
- Add one characterful Latin display face for headlines (suggested **Fraunces**; if it renders poorly, propose an alternative with a screenshot). Add **Noto Nastaliq Urdu** for Urdu display headings only, loaded only for the Urdu locale. Nastaliq needs generous line height and room for tall ascenders; never use it in dense text or UI.
- Fluid, large type scale for headlines (use `clamp`), calm body text, comfortable line lengths. Urdu body text is at least 16 px with the existing 1.9 line height.

**Motion (Motion library, `motion/react`)**

- Purposeful, quick, quiet: the tick drawing, the register filling, the ledger appending, gentle scroll-in for text blocks.
- Everything respects `prefers-reduced-motion` (show the final state, no movement). Auto-playing motion runs once and stops. Horizontal motion mirrors in RTL.
- No parallax, no scroll-jacking, no cursor effects, no looping decorative animation.
- Motion lives in small client components. Most of each page stays a Server Component.

**Imagery rules**

- **No** stock photos, AI images, 3D renders, mesh gradients, blobs, glassmorphism, emoji, or logo walls.
- Use code-built product previews, inline SVG diagrams and the ruled-paper language. If something needs a picture and cannot be built, leave a clearly marked placeholder and add it to the TODO file.

## 7. Page-by-page content brief

Write real, specific copy in both languages. The headlines below are **seeds** to establish tone. Improve them if you can do better, and keep the meaning honest. Urdu is not a literal translation: write natural Urdu in a plain, respectful register, use the glossary in `docs/design-system.md`, and list every Urdu string in `docs/marketing-todo.md` for native review.

### Home (`/`)

Hero seed: **"Roll call, without the register."** Supporting line: Hazri is school management that starts where the school day starts: attendance. Then fees you can trust, notices, and parents who are informed. Urdu seed: **"رجسٹر کے بغیر حاضری"**. Buttons: **Join the pilot** and **See how a day works**. Beside it: the live register. Status line under it: "Being built with pilot schools."

Sections (in this order; vary the layouts, no eyebrow-heading-subtitle repetition):

1. **Hero** with the live register.
2. **A school day, in order.** A vertical or horizontal timeline from the first bell to the evening: attendance is marked, the timetable and notices guide the day, fees are collected, a parent checks in. Each step names the actual action and its status chip (Building now). This replaces the module grid.
3. **Present by default.** A short attendance story with the principle (everyone starts present; you tap the exceptions) and a link to the attendance page.
4. **A ledger, not a spreadsheet.** A short fees story with a compact ledger preview and a link to the fees page.
5. **One school, three views.** Three large editorial panels (principal, teacher, parent) with different layouts, each linking to its page.
6. **Urdu, properly.** The same register side by side in English and Urdu, with a short, honest explanation of what "bilingual" covers.
7. **Built with schools, not for them.** The pilot invitation: what we are asking for and what schools get (placeholders where facts are not decided), and a three-step "how the pilot works" (`TODO(owner)` for the real steps).
8. **What's coming.** A calm roadmap strip with the three honest statuses (Building now, Next, Later), including payments and WhatsApp marked as Later.
9. **Questions people ask.** An accessible accordion with honest answers: Is Hazri live? Is my school's data separate from other schools'? Does it work in Urdu? Can parents use it? What does it cost? Does it connect to JazzCash or Easypaisa? (Answer: not yet, it is planned.)
10. **Closing invitation** to `/pilot`.

### Features (`/features`)

Not a grid of identical cards. Group by the school's own language (Every day, Money, People, Learning, Communication), show each module with a one-line concrete description of the real experience (for example "Mark a class on your phone, then fix exceptions by exception"), a status chip, and links only where a deep page exists. Include a plain-language "how it fits together" diagram in inline SVG.

### Attendance (`/features/attendance`)

Seed: **"Present by default. Tap the exceptions."** Larger version of the live register with keyboard hints. Explain: statuses and what each means, the edit window and audit trail, parents seeing attendance (Building now), summaries for admins. Honest "design goal" copy about speed (for example "designed so a class of 40 takes under a minute"), not a measured claim. A short section on working on a slow connection (retry-safe saving) written as a design intention.

### Fees (`/features/fees`)

Seed: **"A ledger that remembers everything and rewrites nothing."** The working ledger preview. Explain: fee heads and plans, vouchers, recording payments and receipts, concessions and fines as explicit lines, reversals instead of edits, dues and defaulter lists, what parents see. Say plainly that online payments are Later.

### For principals (`/for/principals`)

Seed: **"See the whole school before the first bell has finished ringing."** A "morning view" preview (attendance by class, dues, notices) built in code with an accessible table alternative. Topics: structure and roles, who can see what, audit trail, one login for staff, data export. Sample data captioned.

### For teachers (`/for/teachers`)

Seed: **"Give teachers their time back."** The teacher's day: the register on a phone, my classes and timetable, posting a notice. Mention keyboard shortcuts and one-handed use. Teachers see only their own classes.

### For parents (`/for/parents`)

Seed: **"Know how your child's day went, without calling the school."** The phone preview: attendance, dues and receipts, notices. Reassure on privacy: a parent sees only their own children. Label parent access "Building now" (it is P0 in the PRD) and add a `TODO(owner)` to confirm that parents get accounts during the pilot (PRD open decision 5). Say clearly that it is not released yet. Multiple children in one account.

### Pilot (`/pilot`)

The conversion page. Seed: **"Help us build it right."** Explain who we are looking for (for example small and mid-sized private schools) and what we ask of them, with `TODO(owner)` where terms are undecided. Contains the **pilot form** (section 10) and alternative contact channels (email, WhatsApp placeholder). Form is accessible, short and forgiving.

### Security (`/security`)

Seed: **"Every school's data stays its own."** Plain language, based on `docs/security.md`: data separation between schools (and that it is enforced in the database as well as the code, as a design principle), roles and permissions, audit trail, backups as a stated plan, protection of children's data, who owns the data, and how to report a vulnerability (`security@hazri.io`). Include a "status" note that clearly separates what is designed from what is already running. No badges, no certification claims.

### About (`/about`)

Seed: **"Named after the first thing that happens every school day."** The meaning of Hazri, why attendance is the starting point, the principle of building with schools. Team section is a labelled placeholder (`TODO(owner)`: names, roles, short bios, no stock photos; use initials monograms if photos are missing).

### Pricing (`/pricing`, hidden)

Seed: **"Pricing, decided with our first schools."** Fully built, driven by a typed `pricing` config so real plans can be added without redesign, rendered only when `siteFlags.pricingPublished` is true. Plans must **not** be identical-card templates. Excluded from nav, sitemap and indexing while hidden.

### Privacy and Terms

Page shell, a table of contents with the headings a school will expect, and a visible "Draft, pending legal review" banner. No invented clauses.

### 404 and error

Seed 404: **"This page is marked absent."** (Urdu: "یہ صفحہ غیر حاضر ہے۔") with helpful links back. A friendly error page with a retry.

## 8. Technical requirements

**Stack and rules from the repo**

- Next.js 16.5 App Router, `[locale]` segment with `en` (default, no prefix) and `ur` (`/ur`). Use `next-intl` helpers already set up. Import `Link`, `useRouter`, `usePathname` and `redirect` only from `@/i18n/navigation`.
- Every page follows the existing pattern: validate the locale, call `setRequestLocale`, use `getTranslations` on the server. Add `generateStaticParams` where needed. Pages must be statically prerendered (marketing pages have no per-request data).
- TypeScript strict. **No `any`**, ever (the commit hook rejects it). Use `unknown` and narrow.
- **Tailwind logical properties only** (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`). No `ml-`, `mr-`, `left-`, `right-`, `text-left`. Mirror direction-bearing icons and motion with `rtl:` variants.
- Feature-based structure: marketing UI lives in `src/features/marketing/` (`components/`, `utils/`, `types/`, plus a `fixtures/` folder for clearly labelled sample data) with a public `index.ts`. The pilot form lives in `src/features/leads/` (schema, service, hook, components). Route files in `src/app/[locale]/(marketing)/` stay **thin** and only compose features. Layout pieces (header, footer, mobile menu) go in `src/components/layout/`. Pages outside the feature import only from `@/features/<name>`.
- All user-facing strings, including `aria-label`, `alt` and page titles, live in `messages/en.json` and `messages/ur.json`, grouped in a namespace per page or section. Keys are typed, so a missing key must fail `typecheck`. Prefer ICU plurals and the `next-intl` formatters for numbers, dates and PKR.
- Brand and contact values come from `src/config/site.ts`. Do not hard-code "Hazri", emails or domains in components.
- Use `next/font` for fonts. Load Nastaliq for `ur` only. Check the cost of each font file and report it.
- Run `npx shadcn@latest init` (or the shadcn MCP equivalent) and apply the colour tokens from `docs/design-system.md`. Convert every generated component to logical properties. Add only the primitives you use (expected: Button, Sheet, Accordion, DropdownMenu or NavigationMenu, Form, Input, Textarea, Select, Checkbox, Label, Badge, Tooltip).

**Allowed new dependencies:** `motion`, shadcn/Radix primitives, `lucide-react` (already installed), `react-hook-form`, `zod` and `@hookform/resolvers` (already installed). **Anything else needs my approval first.** No Lottie, GSAP, Three.js, carousel or animation-scroll libraries.

**Server and client**

- Server Components by default. Client components only for the register, ledger, accordion, mobile menu, language switcher and the form. Keep them small and push `"use client"` to the leaves.
- Demos hold state in React only. No storage, no network, no timers that keep running off-screen.

**SEO and sharing**

- Per-page, per-locale metadata (title, description, canonical, `hreflang` alternates for `en` and `ur`, Open Graph and Twitter cards). Unique titles and descriptions.
- `sitemap` and `robots` via the Next.js file conventions. Only the production host (`https://hazri.io`) is indexable. Any other host (staging, previews) must be `noindex` and disallowed. Hidden pages (pricing) are excluded.
- JSON-LD for `Organization`, `WebSite` and the FAQ only. Never add ratings, offers or review markup.
- An Open Graph image per locale. If generating it dynamically needs a font fetch that is not practical, ship a simple static one and note it in the TODO file.

**Performance targets (measure and report, do not guess)**

- Mobile LCP under 2.5 s, CLS under 0.1, INP good. Keep first-load JavaScript for the home page lean and report the route sizes from `next build`.
- No layout shift from fonts or animation. Reserve space.
- No images unless necessary. Inline SVG for illustration. Lazy-load anything below the fold that is heavy.

**Pilot form and the API that does not exist yet**

- Fields: your name, school name, your role, city, WhatsApp or phone number, approximate number of students (ranges), and a message. A consent checkbox that links to the privacy page. A hidden honeypot field for bots.
- Validate with a Zod schema (client for usability; the API will validate again later). Follow the layering: component, hook (TanStack Query mutation), service (Axios `apiClient`).
- The service targets `POST /v1/leads`, which **is not built yet**. Gate it behind `NEXT_PUBLIC_LEADS_ENABLED`. When it is off (the default), the form UI still renders but the primary path is the visible **email and WhatsApp** contact options, and the submit button does not pretend to succeed. Never show a fake success state. Add the variable to `.env.example`, `src/config/env.ts` and the README.
- Accessible errors: an error summary that receives focus after a failed submit, per-field messages, no loss of entered data.

**Quality gates (every commit)**

- Conventional commit messages (`feat: …`, `fix: …`). Never use `--no-verify`. The hooks run Prettier, ESLint and the `any` rule.
- Before each commit: `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build` must all pass.
- Do not change CI, branch rules, hooks or the lint configuration without asking.

## 9. The interactive previews (behaviour spec)

All previews use fictional sample data from `fixtures/`, are labelled **"Design preview, sample data"** (translated), and are fully usable by keyboard.

**Live register**

- 8 to 10 rows. Columns: roll number, name, status. Names are realistic but fictional, with an Urdu rendering for the Urdu locale.
- Each row is a radio group (Present, Absent, Late, Leave) with icon, text and colour, never colour alone. Arrow keys move within a row, Tab moves between rows. Touch targets are at least 44 px.
- A live summary ("7 present, 1 absent") updates and is announced politely only after user interaction. The intro animation is visual only, so it does not spam screen readers, and an equivalent static state is available immediately for assistive technology.
- "Mark all present" and "Reset" buttons. Works with reduced motion (renders the final state).

**Ledger**

- Rows: charge, payment, an incorrect payment, its reversal, the corrected payment. Each row shows type, date, amount (PKR with "Rs" and thousands separators), and a running balance.
- A "Fix a mistake" control appends a reversal line and a new line. History is never edited or removed. The balance is computed from the entries (integers, no floating-point arithmetic).
- Table semantics with a caption and proper headers. Announce additions politely.

**Principal's morning view and parent phone**

- Static or lightly interactive, built from semantic HTML and SVG. Any chart has a text summary and a data table alternative. The phone frame is decorative (`aria-hidden`), with the real content accessible next to it or inside it as normal markup.

## 10. Accessibility and RTL acceptance

Follow `docs/accessibility.md` as written. In particular, for this task:

- One `h1` per page, correct heading order, landmarks, a skip link, unique translated titles.
- Visible focus on every interactive element that is never hidden behind the sticky header.
- Contrast ratios recorded for every new colour pair. 44 px touch targets. Works at 200% zoom and 320 px width.
- Reduced motion respected everywhere. No flashing.
- In Urdu: `<html lang="ur" dir="rtl">`, logical properties, mirrored directional icons and motion, `<bdi>` around names, numbers, phone numbers and emails inside sentences, and no truncated or overlapping text from Urdu's greater length.
- Mixed-direction content (an English name in an Urdu sentence) must read correctly.

## 11. Verification you must perform (with the Playwright MCP)

For **every page, in `en` and `ur`**, at widths **375, 768, 1280 and 1536**:

1. Take screenshots. Look at them. Fix what is wrong (overflow, clipping, bad wrapping, broken RTL, weak hierarchy).
2. Confirm: no horizontal scroll, no console errors or warnings, no missing translation keys, no layout shift on load.
3. Keyboard-only walkthrough of the header, mobile menu, language switcher, register, ledger, accordion and form. Confirm visible focus and logical order.
4. Run an automated accessibility check (for example by injecting `axe-core` in the page) and fix violations. Report anything you cannot fix.
5. Emulate `prefers-reduced-motion` and confirm the final states appear without movement.
6. Run Lighthouse (mobile) on Home, Attendance and Pilot if you can, and report the numbers honestly.
7. Run `npm run build` and report the size of each marketing route.

Keep screenshots outside the repository (for example in a temporary folder) and show them to me in each phase report.

## 12. Phases and checkpoints

**Phase 0: Plan (no code).**
Read everything in section 1. Reply with: the proposed file and folder tree; the component list with props at a high level; the token and font additions with computed contrast; the translation namespace plan; the list of dependencies you need; risks and open questions for me. **Wait for my approval.**

**Phase 1: Foundation.**
shadcn init and tokens (light only, dark-scheme rule removed), fonts, `motion` dependency, `Logo` and tick components, marketing layout (header, mobile sheet, footer, language switcher, skip link), page container and section primitives, status chip, "design preview" caption, translation scaffolding, `docs/marketing-todo.md`. Checkpoint: screenshots of the empty shell in both languages and the contrast table.

**Phase 2: Home.**
All ten sections, including the live register and the Urdu showpiece. Checkpoint: screenshots, Lighthouse, bundle sizes.

**Phase 3: Product pages.**
`/features`, `/features/attendance`, `/features/fees` with the ledger preview.

**Phase 4: Audience pages.**
`/for/principals`, `/for/teachers`, `/for/parents` with their previews.

**Phase 5: Conversion, trust and utility pages.**
`/pilot` with the leads feature, `/security`, `/about`, `/pricing` (hidden), `/privacy` and `/terms` shells, 404 and error pages.

**Phase 6: Finish.**
SEO (metadata, sitemap, robots, JSON-LD, Open Graph), the full verification pass in section 11, updates to `docs/architecture.md` (marketing feature, folders, fonts, the previews) and `README.md` (new env var), and a final report.

After each phase: commit with a conventional message, summarise what changed, list deviations and open questions, and wait.

## 13. Definition of done

- [ ] All pages in section 5 exist in English and Urdu and match the content brief
- [ ] Nothing in section 2 or section 4 is violated; every placeholder is in `docs/marketing-todo.md`
- [ ] Looks distinctive and consistent: the register, the tick and the ledger are visible identity, not decoration
- [ ] RTL is correct everywhere, checked visually
- [ ] Accessibility checks and keyboard passes done; contrast table recorded
- [ ] `format`, `lint`, `typecheck` and `build` all pass; commits follow the hooks
- [ ] Performance numbers reported honestly
- [ ] Docs updated; final report lists what was built, deviations, screenshots and what needs my decisions

## 14. Do not

- Do not copy layouts, copy or visuals from eSchool, Our School Software, CampusNave or any template.
- Do not invent facts, numbers, quotes, logos, people, prices, certifications or legal text.
- Do not use `any`, physical left/right classes, `dangerouslySetInnerHTML` (other than safely serialised JSON-LD), inline styles (other than dynamic values), or unreviewed new dependencies.
- Do not put motion on the logged-in app, and do not touch `(auth)` and `(app)` routes except to link to them.
- Do not skip the visual verification, and do not report success you have not seen.
- Do not add analytics, trackers, cookies or third-party scripts.