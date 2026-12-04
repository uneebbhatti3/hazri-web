# Claude Code prompt: build the Hazri marketing website

**How to use this file**

1. Open Claude Code at the root of the `hazri-web` repository and start it in **plan mode**.
2. Create the branch first: `git switch -c feat/marketing-site` (the hooks block work on `main` and `integration`).
3. **Check the tools are ready** (once, before you paste):
   - **taste-skill** (the `design-taste-frontend` skill from `Leonxlnx/taste-skill`). If it is not installed: `npx skills add https://github.com/Leonxlnx/taste-skill`. Install the default skill only. Its `gpt-taste` variant pushes GSAP, which this project does not use.
   - **shadcn MCP**, **21st.dev MCP** and **Playwright MCP** connected in Claude Code (run `/mcp` to confirm).
   - **Magic UI** available through the shadcn registry. After `shadcn init`, the `@magicui` registry is added to `components.json` (URL pattern `https://magicui.design/r/{name}.json`, see magicui.design/docs/mcp). Claude Code is told to do this in phase 1, so you only need network access.
4. Paste everything below the line into Claude Code.
5. It will read the repo, propose a plan and **wait for your approval**, then build in phases and stop after each one so you can review.

---

# TASK

You are building the public marketing website for **Hazri**, a multi-tenant school management SaaS (hazri.io), inside the existing `hazri-web` Next.js repository. It must be a **multi-page, bilingual (English default, Urdu with full RTL), distinctive, finished-looking** website, not a template.

The owner has rejected generic school-software sites, and has also said the result must be **modern and beautiful, not "AI slop" and not old and dated-looking**. Quality bar: a site a good designer would be proud of in 2026, that a school principal in Lahore understands in five seconds, and that a teacher on a mid-range Android phone can use comfortably. Section 4 defines what is unacceptable. Section 6 defines the look. Section 6.2 and 6.3 define how to use the design tools.

## 0. How to work

1. **Read first, then plan, then wait.** Do not write code until the owner approves your plan (section 12, phase 0).
2. Work in the phases in section 12. **Stop at the end of each phase**, report with screenshots and the checklist, and wait for the go-ahead.
3. **Use the design tools together, in this order** (full workflow in section 6.2):
   - **taste-skill** (`design-taste-frontend`): invoke it with the Skill tool **before designing each page**, and again when you critique your own screenshots. It decides direction and polish. It does not override the repository rules or the honesty rules.
   - **shadcn MCP** for UI primitives and for installing registry components.
   - **Magic UI** for animated components, only from the curated list in section 6.3.
   - **21st.dev MCP** for component and layout ideas and building blocks for specific pieces, adapted to our system (section 6.2).
   - **Playwright MCP** to look at your own work in a real browser, in both languages and at several widths. You must visually verify every page. Do not claim a page looks right without looking.
4. Obey the repository's own rules (section 8). If anything in this prompt conflicts with `AGENTS.md` or the files in `docs/`, stop and ask. If a design tool's default (for example taste-skill's, Magic UI's or 21st.dev's) conflicts with this prompt, **this prompt and the repo rules win**.
5. Ask me before adding any dependency not listed in section 8.

## 1. Read these first (mandatory)

- `docs/rules.md` (binding, and it wins over everything in this file).
- `AGENTS.md` and `CLAUDE.md`: this is a **new Next.js version (16.5)** with Cache Components. It differs from what you remember. Read the relevant guides in `node_modules/next/dist/docs/` (at least: proxy, internationalization, Cache Components, metadata and `sitemap`/`robots`, `opengraph-image`, fonts) **before** writing code.
- `docs/prd.md` (sections 1 to 8: the product, the users and what is and is not built)
- `docs/design-system.md` (tokens, type, motion, iconography, content rules, Urdu glossary)
- `docs/accessibility.md` (WCAG 2.2 AA and RTL rules; the definition of done applies to every page)
- `docs/architecture.md` and `docs/git-workflow.md`
- `docs/security.md` sections 1, 7 and 11 (so the public Security page is truthful)
- Existing code: `src/app/[locale]/`, `src/i18n/`, `src/config/`, `src/components/layout/language-switcher.tsx`, `src/styles/globals.css`, `messages/en.json`, `messages/ur.json`, `eslint.config.mjs`

## 2. Content rules (read `docs/rules.md` first; it wins over this file)

Write the site as a finished product that is live. Describe features as features.

- **No labels:** no "Building now / Next / Later", no "coming soon", no "Design preview" or "Sample data" captions, no "being built" disclaimers, no roadmap section.
- **Realistic data in demos.** The register, ledger and phone previews use realistic fictional data, shown normally and never announced as fake.
- **No `TODO(owner)` markers** and no `marketing-todo.md`. Where a fact is missing, make a sensible choice and move on.
- **No customer proof that does not exist:** no named customer logos, attributed quotes or statistics such as school counts or uptime. The product UI is the proof.
- **Security copy** restates the commitments in `docs/security.md`. No certifications, no legal terms invented.
- **Pricing page** is built but hidden behind `siteFlags.pricingPublished = false`.

## 3. Audience and positioning

- **Primary buyers:** principals and owners of small and mid-sized private schools in Pakistan (starting with Lahore).
- **Daily users:** teachers, accounts clerks, then parents. Many are on phones, some read Urdu more comfortably than English.
- **Core idea:** Hazri starts where the school day starts, with **attendance** (the name is the Urdu word for it), and builds outward: fees you can trust, notices, and parents who are informed.
- **Tone:** plain, warm, specific, respectful. Short sentences. Say what the product does, not how wonderful it is. No buzzwords ("seamless", "cutting-edge", "all-in-one", "empower", "revolutionise", "next-gen").
- **Primary call to action everywhere:** **Contact us** (links to `/contact`). Secondary: see how it works. "Log in" exists for returning users and links to the app.

## 4. What unacceptable looks like (do not do this)

Three kinds of failure. **Avoid all three.**

### 4.1 The generic, dated school-software template

We reviewed three Pakistani school-software sites (eSchool, Our School Software, CampusNave). They share these problems. **Avoid every one of them:**

1. The same template: hero, logo strip, grid of 8 to 20 identical module cards, stats counters, "Why choose us", testimonial carousel, pricing cards, closing CTA.
2. Unsupported superlatives and statistics (for example "No. 1", "1,200+ schools", "99.9% uptime", a rating out of five) with no source, and stats counters that render as "0+".
3. The same logo strip repeated, and truncated testimonials.
4. Every section using the same eyebrow label + large heading + subtitle + "Learn more →" pattern.
5. Abstract module names and interchangeable benefit words (Reliability, Scalability, Innovation).
6. Dashboard screenshots floating on gradients; stock photos of smiling children; 3D blobs; purple or blue gradients; emoji as icons; icons in rounded squares as a feature grid.
7. Identical pricing cards with a "Most popular" badge.
8. Stale details (wrong copyright year) and missing spaces in headings: proofread everything.

### 4.2 Old and dated-looking

- Cramped layouts, small or low-contrast text, heavy borders and drop shadows, boxed "widgets" everywhere.
- Mega-menus, carousels, sliders, auto-playing video, pop-ups and floating chat bubbles.
- Corporate blue, tiny stock icons, clip-art illustrations, low-resolution screenshots, inconsistent spacing.
- Every section a different style, or every section the same style. Neither has a system.
- Slow, janky or missing interaction states. Anything that feels like a 2015 theme.

### 4.3 AI slop (the visual sameness of generated sites)

None of these may appear:

- Purple-to-blue or any rainbow gradients, gradient text, glowing orbs and blurred blobs, aurora backgrounds, neon glows.
- A centred hero with a pill badge ("New", a sparkle emoji), a gradient headline and two identical buttons, on a dark background.
- A three-column grid of identical cards, each with an icon in a rounded square, a title and two lines of text.
- Everything `rounded-2xl` with a soft shadow, glassmorphism panels, hairline-border cards stacked in endless grids.
- Emoji or sparkle icons, stock "smiling teacher" imagery, 3D renders, mascots.
- Meteors, particles, orbiting circles, ripples, confetti, spotlight cards that follow the mouse, shimmer on every button.
- Fake-perfect numbers, invented names ("John Doe", "Acme"), invented logos, round-number metrics.
- Filler copy ("Revolutionise your school", "Seamless, powerful, intuitive") that could describe any product.
- Motion everywhere, all at once, with nothing that earns its place.

## 5. Sitemap (all pages exist in `en` and `ur`)

| Route                  | Purpose                                                                                            | Nav               |
| ---------------------- | -------------------------------------------------------------------------------------------------- | ----------------- |
| `/`                    | Home: the idea in one scroll, ends in a contact call to action                                     | Logo              |
| `/features`            | Everything Hazri does, module by module                                                            | Product           |
| `/features/attendance` | Flagship deep dive with a working register preview                                                 | Product           |
| `/features/fees`       | The ledger principle, with a working ledger preview                                                | Product           |
| `/for/principals`      | The owner's and principal's view of the school                                                     | Who it's for      |
| `/for/teachers`        | The teacher's day                                                                                  | Who it's for      |
| `/for/parents`         | What parents and students see                                                                      | Who it's for      |
| `/contact`             | **Main conversion page:** contact us, book a demo                                                  | Primary button    |
| `/security`            | How data is kept separate and protected, in plain language                                         | Header and footer |
| `/about`               | Why Hazri exists, the name, the team                                                               | Footer            |
| `/pricing`             | Built but **hidden** behind `siteFlags.pricingPublished = false`: not in nav or sitemap, `noindex` | Hidden            |
| `/privacy`, `/terms`   | Structure and table of contents only, clearly marked draft                                         | Footer            |
| 404 and error pages    | On-brand and helpful                                                                               | n/a               |

Navigation: header with logo, **Product** (menu: Attendance, Fees, All features), **Who it's for** (menu: Principals, Teachers, Parents), **Security**, language switcher (**English | اردو**), **Log in**, and the **Contact us** button. On mobile everything moves into an accessible full-height sheet. Footer: product, audiences, company, legal, contact emails (`hello@hazri.io`, `security@hazri.io`), language.

Put the flags and contact details in `src/config/site.ts`. WhatsApp number and social links go there too.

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
5. **The phone.** A restrained **Android** phone frame (most users are on mid-range Android phones; use the Magic UI Android device mock restyled to our tokens, or build it in CSS; no photos) showing the parent view.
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

- Purposeful, quick, polished: the tick drawing, the register filling, the ledger appending, a refined entrance for text blocks (Magic UI Blur Fade, tuned subtle), a marker highlight on key words.
- **Motion budget:** a small number of memorable signature moments per page (about three to five), and quiet, consistent micro-interactions everywhere else (hover, press, focus, expand). Springs and easing are chosen once and reused so the whole site moves with one personality.
- Everything respects `prefers-reduced-motion` (show the final state, no movement). Auto-playing motion runs once and stops. Horizontal motion mirrors in RTL.
- No parallax, no scroll-jacking, no cursor effects, no looping decorative animation.
- Motion lives in small client components. Most of each page stays a Server Component.

**Imagery rules**

- **No** stock photos, AI images, 3D renders, mesh gradients, blobs, glassmorphism, emoji, or logo walls.
- Use code-built product previews, inline SVG diagrams and the ruled-paper language. If something needs a picture and cannot be built, make a sensible choice and keep going.

### 6.1 Make it feel modern (what "good" looks like in 2026)

- **Confident typography.** Large, tightly set headlines with real contrast between display and body sizes, a deliberate type scale, and proper Urdu typesetting. Type is the main illustration.
- **A clear system.** One spacing scale, one radius family, one border and shadow recipe, one motion personality, used everywhere, including in borrowed components.
- **Considered composition.** Asymmetry, deliberate whitespace, strong alignment, varied section shapes, and one or two moments that break the grid on purpose. Contrast in scale and density between sections.
- **Surfaces with craft.** Paper and ink surfaces, hairline rules, subtle layering and fine shadows, an occasional full-width **ink section** (ink background, paper text, checked for contrast) to create rhythm. This is a designed section, not an OS dark mode.
- **Product as hero.** The interactive register, ledger and phone are the visuals. They look like real, polished software.
- **Interaction detail.** Satisfying states for hover, press, focus and selection. Smooth, springy but short transitions. Nothing laggy, nothing that moves content under the cursor.
- **Performance is part of beauty.** Fast, stable, no layout jumps.

### 6.2 Tool workflow (how to use the design tools)

1. **taste-skill first.** Before designing each page, invoke the `design-taste-frontend` skill. Set its dials for this project and say what you chose and why in your plan: **VARIANCE high** (distinctive, non-templated layouts), **MOTION moderate** (purposeful, within the motion budget), **DENSITY low to medium** (airy, readable). Check the skill's own documentation for the exact scale. Follow its pre-flight and anti-slop checks. If it suggests something that breaks a rule here (for example GSAP, dark-only themes, stock imagery), ignore that suggestion.
2. **Design the page in words and structure before components.** For each page write down: the one message, the sequence of sections, the shape of each section, the signature moment. Check that no two consecutive sections share a layout.
3. **Source components in this order:** (a) our own shadcn primitives via the shadcn MCP, (b) the curated Magic UI list in section 6.3 for animated pieces, (c) the **21st.dev MCP** to explore or generate options for a specific piece (navigation, accordion, timeline, segmented control, form layout, device frame, animated list, text effects), then **rewrite what you take** to our tokens, logical properties, RTL behaviour, accessibility rules and motion personality. You may build on 21st.dev components as a starting point. You may **not** drop in a finished hero, pricing section, feature grid or testimonial section unchanged, and you must not let borrowed pieces look like a patchwork of different libraries.
4. **Explore before committing.** For the **home hero**, sketch two genuinely different directions in words, build both quickly, screenshot them in English and Urdu, and choose with a written critique against sections 4 and 6.1. Show me both and your recommendation in the phase report.
5. **Critique loop.** After building each page: screenshot (Playwright MCP), run the taste-skill critique against the screenshots, list what is generic, cramped, inconsistent, or off-brand, fix it, and repeat at least once. Do not stop at "it works".
6. **Consistency pass.** At the end of each phase, check that borrowed components share the same radius, borders, shadows, spacing, easing and focus style as the rest of the site.

### 6.3 Magic UI: curated use

Magic UI components are installed through the shadcn registry (`@magicui`) into `src/components/magicui/`. Each one becomes **our code**: convert it to logical properties, tokens and RTL, make it respect reduced motion, give it accessible names, remove anything unused, and make it pass lint (no `any`).

**Use, with a stated purpose each time**

| Component                                                    | Purpose in Hazri                                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Blur Fade                                                    | The one standard entrance for text and panels, tuned subtle                                       |
| Animated List                                                | Ledger entries appearing, the parent's notice feed                                                |
| Number Ticker                                                | **Only** for live computed values in demos (present count, ledger balance). Never marketing stats |
| Text Highlighter                                             | The marigold marker stroke on key words in headlines, matching the teacher's marker               |
| Text Animate or Text Reveal                                  | At most one use, for the hero headline                                                            |
| Android device mock (and Safari mock if it fits)             | The parent phone and, if useful, the principal's morning view                                     |
| Animated Beam                                                | At most once: the "how it fits together" diagram on `/features`                                   |
| Grid Pattern, Dot Pattern or Striped Pattern, restyled       | Becomes the ruled-paper structure (horizontal rules, subtle)                                      |
| Noise Texture                                                | Optional, very subtle paper grain, only if it costs nothing in performance                        |
| Progressive Blur                                             | Soft edges on scroll containers, if it is smooth on a mid-range phone                             |
| Scroll Progress                                              | A thin reading-progress bar on long pages, optional                                               |
| Interactive Hover Button (restyled) or our own shadcn Button | The primary call to action, with a refined hover and a mirrored arrow in RTL                      |

A bento-style asymmetric layout is allowed on `/features` **only if every cell contains a real mini-preview** (not an icon and two lines of text).

**Do not use:** Meteors, Particles, Floating 3D Particles, Confetti, Orbiting Circles, Globe, Dotted Map, Icon Cloud, Ripple (background or button), Rainbow Button, Pulsating Button, Shimmer Button, Neon Gradient Card, Border Beam, Shine Border, Magic Card, Glare Hover, Aurora Text, Animated Gradient Text, Animated Shiny Text, Sparkles Text, Comic Text, Kinetic Text, Morphing Text, Text 3D Flip, Hyper Text, Retro Grid, Flickering Grid, Light Rays, Warp Background, Cool Mode, Smooth Cursor, Pointer, Lens, Avatar Circles (implies users that do not exist), Marquee (moving content hurts accessibility and invites fake logo walls), Terminal, Code Comparison, File Tree, Tweet Card, Hero Video Dialog (no video exists), Dock.

If you believe a component outside the allowed list would genuinely improve a page, propose it in your plan with the reason and wait for approval. The test: it must serve the register concept and the user's task, not just look impressive.

## 7. Page-by-page content brief

Write real, specific copy in both languages. The headlines below are **seeds** to establish tone. Improve them if you can do better, and keep the meaning accurate. Urdu is not a literal translation: write natural Urdu in a plain, respectful register, use the glossary in `docs/design-system.md`, and list every Urdu string in `docs/marketing-todo.md` for native review.

### Home (`/`)

Hero seed: **"Roll call, without the register."** Supporting line: Hazri is school management that starts where the school day starts: attendance. Then fees you can trust, notices, and parents who are informed. Urdu seed: **"رجسٹر کے بغیر حاضری"**. Buttons: **Join the pilot** and **See how a day works**. Beside it: the live register. Status line under it: "Being built with pilot schools."

Sections (in this order; vary the layouts, no eyebrow-heading-subtitle repetition):

1. **Hero** with the live register.
2. **A school day, in order.** A vertical or horizontal timeline from the first bell to the evening: attendance is marked, the timetable and notices guide the day, fees are collected, a parent checks in. Each step names the actual action and its status chip. This replaces the module grid.
3. **Present by default.** A short attendance story with the principle (everyone starts present; you tap the exceptions) and a link to the attendance page.
4. **A ledger, not a spreadsheet.** A short fees story with a compact ledger preview and a link to the fees page.
5. **One school, three views.** Three large editorial panels (principal, teacher, parent) with different layouts, each linking to its page.
6. **Urdu, properly.** The same register side by side in English and Urdu, with a short explanation of what "bilingual" covers.
7. **Contact.** A short, confident invitation to talk to us, with the contact form and email.
8. **Security in brief.** Three plain sentences on data separation and access, linking to `/security`.
9. **Questions people ask.** An accessible accordion with straight answers: Is my school's data separate from other schools'? Does it work in Urdu? Can parents use it? What does it cost? Does it connect to JazzCash or Easypaisa? (Answer: not yet, it is planned.)
10. **Closing invitation** to `/contact`.

### Features (`/features`)

Not a grid of identical cards. Group by the school's own language (Every day, Money, People, Learning, Communication), show each module with a one-line concrete description of the real experience (for example "Mark a class on your phone, then fix exceptions by exception"), a status chip, and links only where a deep page exists. Include a plain-language "how it fits together" diagram in inline SVG.

### Attendance (`/features/attendance`)

Seed: **"Present by default. Tap the exceptions."** Larger version of the live register with keyboard hints. Explain: statuses and what each means, the edit window and audit trail, parents seeing attendance, summaries for admins. A short section on working on a slow connection (retry-safe saving) written as a design intention.

### Fees (`/features/fees`)

Seed: **"A ledger that remembers everything and rewrites nothing."** The working ledger preview. Explain: fee heads and plans, vouchers, recording payments and receipts, concessions and fines as explicit lines, reversals instead of edits, dues and defaulter lists, what parents see. Say plainly that online payments are Later.

### For principals (`/for/principals`)

Seed: **"See the whole school before the first bell has finished ringing."** A "morning view" preview (attendance by class, dues, notices) built in code with an accessible table alternative. Topics: structure and roles, who can see what, audit trail, one login for staff, data export. Sample data captioned.

### For teachers (`/for/teachers`)

Seed: **"Give teachers their time back."** The teacher's day: the register on a phone, my classes and timetable, posting a notice. Mention keyboard shortcuts and one-handed use. Teachers see only their own classes.

### For parents (`/for/parents`)

Seed: **"Know how your child's day went, without calling the school."** The phone preview: attendance, dues and receipts, notices. Reassure on privacy: a parent sees only their own children. Say clearly that it is not released yet. Multiple children in one account.

### Contact (`/contact`)

The conversion page. Seed: **"Let's talk about your school."** A short, accessible form (name, school, role, city, phone or WhatsApp, message), plus email and WhatsApp options. Forgiving validation, nothing else.

### Security (`/security`)

Seed: **"Every school's data stays its own."** Plain language, based on `docs/security.md`: data separation between schools (and that it is enforced in the database as well as the code, as a design principle), roles and permissions, audit trail, backups as a stated plan, protection of children's data, who owns the data, and how to report a vulnerability (`security@hazri.io`). Include a "status" note that clearly separates what is designed from what is already running. No badges, no certification claims.

### About (`/about`)

Seed: **"Named after the first thing that happens every school day."** The meaning of Hazri, why attendance is the starting point. A team section with initials monograms, names, roles and short bios.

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
- Feature-based structure: marketing UI lives in `src/features/marketing/` (`components/`, `utils/`, `types/`, plus a `fixtures/` folder for demo data) with a public `index.ts`. The contact form lives in `src/features/leads/` (schema, service, hook, components). Route files in `src/app/[locale]/(marketing)/` stay **thin** and only compose features. Layout pieces (header, footer, mobile menu) go in `src/components/layout/`. Pages outside the feature import only from `@/features/<name>`.
- All user-facing strings, including `aria-label`, `alt` and page titles, live in `messages/en.json` and `messages/ur.json`, grouped in a namespace per page or section. Keys are typed, so a missing key must fail `typecheck`. Prefer ICU plurals and the `next-intl` formatters for numbers, dates and PKR.
- Brand and contact values come from `src/config/site.ts`. Do not hard-code "Hazri", emails or domains in components.
- Use `next/font` for fonts. Load Nastaliq for `ur` only. Check the cost of each font file and report it.
- Run `npx shadcn@latest init` (or the shadcn MCP equivalent) and apply the colour tokens from `docs/design-system.md`. Convert every generated component to logical properties. Add only the primitives you use (expected: Button, Sheet, Accordion, DropdownMenu or NavigationMenu, Form, Input, Textarea, Select, Checkbox, Label, Badge, Tooltip).
- Add the **`@magicui` registry** to `components.json` (URL pattern `https://magicui.design/r/{name}.json`) after `shadcn init`, and install only the components approved from section 6.3. Magic UI code lives in `src/components/magicui/` and is held to the same lint, RTL, token and accessibility rules as everything else. Remove unused props, variants and demo code.

**Allowed new dependencies:** `motion` (which Magic UI components rely on), shadcn/Radix primitives, Magic UI components from the approved list, `lucide-react` (already installed), `react-hook-form`, `zod` and `@hookform/resolvers` (already installed). **Anything else needs my approval first.** No Lottie, GSAP, Three.js, carousel or animation-scroll libraries.

**Server and client**

- Server Components by default. Client components only for the register, ledger, accordion, mobile menu, language switcher and the form. Keep them small and push `"use client"` to the leaves.
- Demos hold state in React only. No storage, no network, no timers that keep running off-screen.

**SEO and sharing**

- Per-page, per-locale metadata (title, description, canonical, `hreflang` alternates for `en` and `ur`, Open Graph and Twitter cards). Unique titles and descriptions.
- `sitemap` and `robots` via the Next.js file conventions. Only the production host (`https://hazri.io`) is indexable. Any other host (staging, previews) must be `noindex` and disallowed. Hidden pages (pricing) are excluded.
- JSON-LD for `Organization`, `WebSite` and the FAQ only. Never add ratings, offers or review markup.
- An Open Graph image per locale. If generating it dynamically needs a font fetch that is not practical, ship a simple static one.

**Performance targets (measure and report, do not guess)**

- Mobile LCP under 2.5 s, CLS under 0.1, INP good. Keep first-load JavaScript for the home page lean and report the route sizes from `next build`.
- No layout shift from fonts or animation. Reserve space.
- No images unless necessary. Inline SVG for illustration. Lazy-load anything below the fold that is heavy.

**Contact form**

- Fields: name, school name, role, city, phone or WhatsApp, message, a consent checkbox linking to the privacy page, and a hidden honeypot field.
- Zod schema, then component, hook (TanStack Query mutation), service (Axios `apiClient`) in `src/features/leads/`, posting to `POST /v1/leads`.
- Accessible errors: an error summary that receives focus after a failed submit, per-field messages, no loss of entered data.

**Quality gates (every commit)**

- Conventional commit messages (`feat: …`, `fix: …`). Never use `--no-verify`. The hooks run Prettier, ESLint and the `any` rule.
- Before each commit: `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build` must all pass.
- Do not change CI, branch rules, hooks or the lint configuration without asking.

## 9. The interactive previews (behaviour spec)

All previews use realistic data from `fixtures/`, shown without any caption, and are fully usable by keyboard.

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
6. Run Lighthouse (mobile) on Home, Attendance and Contact if you can, and report the numbers.
7. Run `npm run build` and report the size of each marketing route.
8. **Taste review.** Invoke taste-skill on the final screenshots of each page. Answer in the phase report, with evidence from the screenshots: What is the one memorable thing on this page? Which sections share a layout? Where does it look generic, dated or "AI-made"? Is every animated element earning its place? Do borrowed components match our system? Then fix what you found and say what changed.

Keep screenshots outside the repository (for example in a temporary folder) and show them to me in each phase report.

## 12. Phases and checkpoints

**Phase 0: Plan (no code).**
Read everything in section 1 and invoke taste-skill. Confirm which design tools are actually available in this session (taste-skill, shadcn MCP, 21st.dev MCP, Magic UI registry, Playwright MCP); if one is missing, tell me and wait. Reply with:

- the **design direction** in your own words: the concept, the dial settings for taste-skill and why, the look and feel, and how it avoids sections 4.1 to 4.3;
- the **two hero directions** you will explore;
- a **Magic UI table**: each component you propose to use and where and why, plus any component outside the allowed list that you want to propose;
- how you will use the **21st.dev MCP** (which pieces you expect to source there);
- the proposed file and folder tree; the component list with props at a high level; the token and font additions with computed contrast; the translation namespace plan; the list of dependencies you need; risks and open questions for me.

**Wait for my approval.**

**Phase 1: Foundation.**
shadcn init and tokens (light only, dark-scheme rule removed), the `@magicui` registry, fonts, `motion` dependency, the motion personality (shared easing, springs, durations) as one reusable module, `Logo` and tick components, marketing layout (header, mobile sheet, footer, language switcher, skip link), page container and section primitives, translation scaffolding. Checkpoint: screenshots of the empty shell in both languages, the contrast table and a one-page "design kit" screen (not routed in production) showing type, colour, buttons, ruled paper, the tick and the first Magic UI pieces restyled.

**Phase 2: Home.**
Build both hero directions, show me both with your critique and recommendation, then, **after I choose**, build all ten sections, including the live register and the Urdu showpiece. Checkpoint: screenshots, taste review, Lighthouse, bundle sizes.

**Phase 3: Product pages.**
`/features`, `/features/attendance`, `/features/fees` with the ledger preview.

**Phase 4: Audience pages.**
`/for/principals`, `/for/teachers`, `/for/parents` with their previews.

**Phase 5: Conversion, trust and utility pages.**
`/contact` with the leads feature, `/security`, `/about`, `/pricing` (hidden), `/privacy` and `/terms` shells, 404 and error pages.

**Phase 6: Finish.**
SEO (metadata, sitemap, robots, JSON-LD, Open Graph), the full verification pass in section 11, updates to `docs/architecture.md` (marketing feature, folders, fonts, the previews) and `README.md` (new env var), and a final report.

After each phase: commit with a conventional message, summarise what changed, list deviations and open questions, and wait.

## 13. Definition of done

- [ ] All pages in section 5 exist in English and Urdu and match the content brief
- [ ] Nothing in section 2 or section 4 is violated
- [ ] Looks distinctive, modern and consistent: the register, the tick and the ledger are visible identity, not decoration
- [ ] Nothing in sections 4.2 and 4.3 appears; no component from the Magic UI "do not use" list; every Magic UI and 21st.dev piece is restyled to our system and has a stated purpose
- [ ] Taste review done on every page, with the fixes it led to
- [ ] Each page has one memorable moment, and no two consecutive sections share a layout
- [ ] RTL is correct everywhere, checked visually
- [ ] Accessibility checks and keyboard passes done; contrast table recorded
- [ ] `format`, `lint`, `typecheck` and `build` all pass; commits follow the hooks
- [ ] Performance numbers reported
- [ ] Docs updated; final report lists what was built, deviations, screenshots and what needs my decisions

## 14. Do not

- Do not copy layouts, copy or visuals from eSchool, Our School Software, CampusNave or any template.
- Do not invent facts, numbers, quotes, logos, people, prices, certifications or legal text.
- Do not use `any`, physical left/right classes, `dangerouslySetInnerHTML` (other than safely serialised JSON-LD), inline styles (other than dynamic values), or unreviewed new dependencies.
- Do not put motion on the logged-in app, and do not touch `(auth)` and `(app)` routes except to link to them.
- Do not skip the visual verification, and do not report success you have not seen.
- Do not add analytics, trackers, cookies or third-party scripts.
- Do not drop in unchanged blocks from 21st.dev or Magic UI, and do not use their default styling. Do not let borrowed pieces look like a patchwork.
- Do not use a Magic UI component because it is impressive. Use it only if it serves the register concept and the user's task.
- Do not skip taste-skill, and do not follow it where it conflicts with this prompt or the repository rules.