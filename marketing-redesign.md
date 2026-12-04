# TASK

Redesign and rebuild the Hazri marketing website. The current version (`docs/design-references/00-current-build.png`) is rejected: it looks generic, flat and monochrome. Match the **quality, energy and visual language** of the four references in `docs/design-references/01` to `04`. They are modern, bright, light-blue SaaS sites with real depth, a strong blue accent, product UI as the hero, and polished cards.

Do not copy any reference pixel for pixel or reuse their text, logos or brands. Take the design language and apply it to Hazri, a school management system for Pakistani schools.

## 0. Read first

1. `docs/rules.md`. It is binding and overrides everything, including this file.
2. `AGENTS.md`. Next.js 16.5 differs from your training data, so read the guides in `node_modules/next/dist/docs/` before writing code.
3. **Open and study every image in `docs/design-references/`.** Before planning, write a short breakdown of each one in your own words: layout, colours, type, depth, how it uses product UI, card styles, section rhythm. Refer back to them while you build each section.
4. The existing code in `src/features/marketing/`, `src/components/layout/`, `src/app/[locale]/(marketing)/`, `messages/`. Reuse working logic (the attendance register, the fee ledger, the language switcher, the contact form), but restyle and recompose everything.

Tools: invoke **taste-skill** (`design-taste-frontend`) before each page and when you review screenshots. Use the **shadcn MCP** for primitives, **Magic UI** (registry `@magicui`) for the few animated pieces listed in section 9, the **21st.dev MCP** for component building blocks (restyle everything to our tokens), and the **Playwright MCP** to screenshot your work. This file and `docs/rules.md` win over any tool default.

## 1. What is wrong with the current build (do not repeat it)

- **No accent colour.** Everything is navy, white and grey. Buttons, links and highlights have no energy.
- **The serif display font** (Fraunces) makes it look like a newspaper, not modern software. Remove it.
- **No depth.** The hero is text plus a flat table. No background, no device, no layering, no shadows, no floating UI.
- **Flat, empty sections.** Grey and white bands with small grey text and big empty areas. The "school day" and "three views" sections are mostly whitespace and borders.
- **Ruled lines that look like bugs.** Full-width horizontal lines cut across the ledger section.
- **Small, low-energy type.** Body text around 14 px in grey, headings without contrast or emphasis.
- **Cards with nothing in them.** Bordered boxes with a title and a sentence, no visuals.

## 2. Design language (extracted from the references)

### 2.1 Colour

Light, airy, blue. One strong accent, used confidently. Put these tokens in `src/styles/globals.css` (shadcn variables) and update `docs/design-system.md` to match. Contrast values are computed.

| Token                | Value                                                  | Use                                                                        |
| -------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------- |
| `--primary`          | `#1A5CF0` (Hazri Blue)                                 | Buttons, links, highlights, active states. White on it: 5.48:1             |
| `--primary-hover`    | `#1550D6`                                              | Hover and pressed. White on it: 6.67:1                                     |
| `--primary-deep`     | `#1347C2`                                              | Footer background, dark blue cards. White on it: 7.75:1                    |
| `--primary-soft`     | `#EEF4FF`                                              | Tinted surfaces, badges, icon tiles. Blue text on it: 4.96:1               |
| `--sky-1` to `sky-3` | `#F5F9FF`, `#DCEAFF`, `#B9D6FF`                        | Hero and band gradients (backgrounds only, never text)                     |
| `--foreground`       | `#0B1220`                                              | Headings and body. 18.7:1 on white                                         |
| `--muted-foreground` | `#556070`                                              | Secondary text. 6.38:1 on white                                            |
| `--subtle-heading`   | `#7A8599`                                              | The grey half of two-tone headlines, **only at 24 px and larger** (3.72:1) |
| `--surface`          | `#FFFFFF`; `--surface-muted` `#F5F8FC`                 | Cards; alternating section bands                                           |
| `--border`           | `#E3E9F2`                                              | Hairline card borders                                                      |
| Status               | success `#15803D`, danger `#DC2626`, warning `#B45309` | Present, absent, late inside product UI only                               |

Rules: blue is the only accent. No purple, no rainbow, no gradient text except the single word highlight described in 2.2 (solid blue is preferred over a gradient). Dark mode is not needed.

### 2.2 Typography

- **Latin:** `Geist` (already loaded) for everything. Headings weight 600, tracking `-0.03em`, line-height 1.05 to 1.1. Body 16 to 18 px, line-height 1.6. No serif.
- **Scale:** hero 56 to 72 px desktop and 40 px mobile; section titles 40 to 48 px desktop and 30 px mobile; card titles 18 to 20 px; small labels 13 px.
- **Two-tone headlines** (HubTub, Fondo, Relink): one part of the headline in `--foreground` and the key phrase in `--primary`, or the second half in `--subtle-heading`. For example: "**Stop chasing** attendance registers" with "Stop chasing" in blue. Use this on the hero and on about half the section titles, not all of them.
- **Urdu:** `Noto Naskh Arabic` for body, `Noto Nastaliq Urdu` for headings (Urdu locale only). Increase line-height for Urdu (headings 1.6, body 1.9). Two-tone styling also applies in Urdu.

### 2.3 Surfaces, depth and shape

- **Cards:** white, `1px` border `--border`, radius 20 px (inner elements 12 px), shadow `0 1px 2px rgba(11,18,32,.04), 0 8px 24px -8px rgba(26,92,240,.12)`. Cards **always contain a visual**: a mini dashboard, chart, list, receipt or phone screen built in code.
- **One highlighted card per group** is solid blue (`--primary`) with white text and a white inner panel (the middle cards in Relink and HubTub, the "Create Profile" card in Sasflo).
- **Floating UI chips:** small white cards with shadow that overlap a device or a section edge, each showing one event ("Class 5-A marked: 32 of 34 present", "Fee received: Rs 4,500", "Notice sent to 6 classes"). Slight rotation (1 to 3 degrees) is allowed.
- **Pill elements:** the navbar, small badges ("Attendance", "Fees"), toggles and secondary buttons are fully rounded.
- **Buttons:** primary is solid blue, fully rounded, 44 to 48 px tall, with a soft blue glow shadow and an arrow icon that slides on hover (mirrored in RTL). Secondary is white with a border.

### 2.4 Backgrounds

- **Hero sky:** a soft vertical gradient from `--sky-2` at the top to white at the bottom, with large, blurred, white cloud shapes built in CSS or SVG (layered radial gradients with blur). No photos, no stock images. It must feel like Relink's and HubTub's sky. If the owner later adds `public/images/hero-sky.webp`, use it instead with the gradient as a fallback.
- **Subtle grid:** a faint grid or dot pattern (Magic UI Grid Pattern or Dot Pattern) masked to fade out, behind the hero device and the calculator.
- **Bands:** alternate white and `--surface-muted`, with one or two sky-gradient bands and one deep-blue band (the footer).

### 2.5 Product UI (the most important visual element)

The references sell their product by showing a polished dashboard in a device. Hazri does the same with **realistic Hazri screens built in React** (no screenshots, no images). Build these as reusable components in `src/features/marketing/components/product-ui/`, using data from `src/features/marketing/fixtures/`:

- **Principal dashboard** (desktop, in a laptop or tablet frame): sidebar (Dashboard, Students, Attendance, Fees, Exams, Notices, Timetable, Settings), greeting "Good morning, Ayesha", stat tiles (Today's attendance 94.2%, Fees collected this month Rs 18.4 lakh, Pending dues Rs 3.1 lakh, Staff present 41 of 43), an attendance-by-class bar chart, a recent payments list and a notices list.
- **Teacher register** (the existing register, restyled): class header, roll list, Present, Absent, Late and Leave toggles, "Mark all present", a live summary.
- **Fee ledger and receipt:** a student's ledger with charges, payments and a reversal; a printable receipt card.
- **Parent app** (in an Android phone frame): child card, today's attendance, monthly attendance ring, dues and a "Pay at school" receipt list, notices.
- **Exam result card:** subject marks, grade, position, a small chart.

Every product screen must look like a real, finished app: consistent spacing, real-looking Pakistani names and amounts in PKR, Urdu versions in the Urdu locale. Follow `docs/rules.md`: no "sample data" captions.

## 3. Sitemap (every page in English and Urdu)

| Route                  | Page                                                        |
| ---------------------- | ----------------------------------------------------------- |
| `/`                    | Home                                                        |
| `/features`            | All features overview                                       |
| `/features/attendance` | Attendance                                                  |
| `/features/fees`       | Fees and receipts                                           |
| `/features/exams`      | Exams and report cards                                      |
| `/features/students`   | Students, guardians and staff                               |
| `/features/timetable`  | Timetable                                                   |
| `/features/notices`    | Notices and parent communication                            |
| `/features/parent-app` | What parents and students see                               |
| `/for/owners`          | For school owners and principals                            |
| `/for/teachers`        | For teachers                                                |
| `/for/admin-staff`     | For the office and accounts staff                           |
| `/pricing`             | Pricing (plans from `src/config/pricing.ts`, see section 6) |
| `/security`            | Security and data protection                                |
| `/about`               | About Hazri                                                 |
| `/contact`             | Contact and book a demo                                     |
| `/privacy`, `/terms`   | Legal                                                       |
| 404, error             | Branded error pages                                         |

Remove the old `/for/principals` and `/for/parents` routes (redirect them to `/for/owners` and `/features/parent-app`).

**Navbar** (Relink, Sasflo): a floating, centred white pill with shadow, sticky with a slight blur once you scroll. Logo at the start; links: Features (mega dropdown with an icon tile and one line per feature, plus a small product preview card), Solutions (Owners, Teachers, Admin staff), Pricing (only when published), Security, About; at the end: the language pill toggle (`EN | اردو`, styled like Relink's `EN SP` pill), Log in, and the blue **Book a demo** button with arrow. On mobile: logo, demo button and a menu button that opens a full-height sheet.

**Footer** (Fondo): a deep-blue (`--primary-deep`) block. A top row with a white CTA card ("Run your school on Hazri" with an email input and Book a demo button) that overlaps the top edge of the footer. Columns: Product, Solutions, Company, Legal, Contact. A **giant "HAZRI" wordmark** across the bottom, in a slightly lighter blue than the background, cut off by the bottom edge. Small row: copyright, language switch, email links.

## 4. Home page, section by section

Each section lists the reference it is based on. Alternate layouts; no two consecutive sections may share the same structure.

### 4.1 Hero (refs: Relink, HubTub, Sasflo)

- **Background:** the sky with clouds (2.4), subtle grid fading out behind the device.
- **Layout (desktop):** centred text block on top, device composition below (Relink and HubTub). Mobile: text, then a cropped device.
- **Badge pill** above the headline: a small white pill with a blue dot and "School management for Pakistan" (not a "New" badge).
- **Headline (two-tone):** "Run your whole school **from one screen**" with the bold phrase in blue. Urdu: write a natural Urdu equivalent, not a word-for-word translation.
- **Subhead** (18 px, muted, max 60 characters per line): attendance, fees, exams and parent updates in one system, in English and Urdu.
- **CTAs:** primary "Book a demo" (arrow), secondary "See how it works" (scrolls to 4.4).
- **Trust line** under the buttons (HubTub style, small text with check icons): "Works in Urdu and English", "Runs on any phone", "Every school's data kept separate". These are product facts.
- **Device composition:** the principal dashboard in a laptop or tablet frame, tilted slightly in 3D perspective (Relink); the parent app in a phone frame overlapping its start edge (Relink's two devices); two or three floating chips around it (HubTub). The device rises in with a short spring on load; chips appear after it with a short stagger.
- **Bottom edge:** the device overlaps into the next section, which starts white.

### 4.2 Proof badge row (ref: HubTub)

A thin full-width row under the hero with three or four blue "stat badge" items (blue label pill followed by text), describing the product, not customers: "**2 languages**, full right-to-left Urdu", "**4 roles**: owner, teacher, accounts, parent", "**1 tap** to mark the whole class present", "**0 data shared** between schools". No customer logos, no customer counts (see `docs/rules.md` section 5).

### 4.3 The problem (ref: Relink "The Data Challenge" + its three cards)

- Left-aligned small eyebrow ("Why Hazri") and title "The daily problems every school office knows", with a pill button "How it works" at the end of the row.
- **Three cards**, the middle one solid blue: "Registers that take half the period", "Fee records nobody can trust", "Parents calling the office all day". Each card has an icon tile, a short paragraph, and **a mini UI at the bottom** (a small bar chart of late marks, a fee row with a red "mismatch" tag, a phone notification stack).

### 4.4 How it works: four steps (ref: HubTub "45-Minute Path")

Title: "From setup to **first register in a day**". Four step cards in a row, each with a blue "Step 1" pill on a connecting line above: set up your school (classes, sections), add students and staff (import from Excel), teachers mark attendance, parents see it on their phone. Each card has an icon at the bottom in a soft-blue tile. On mobile, the steps become a vertical timeline.

### 4.5 Feature showcase (refs: Sasflo "Turn data into smart decisions", HubTub feature cards)

Title: "Everything your school runs on" with a "All features" pill button at the end. Then a **bento grid** of six cards with real mini product UI inside:

1. Attendance (large card): the restyled interactive register; it works when clicked.
2. Fees (tall card): ledger rows plus a receipt.
3. Exams and report cards: a result card with a grade chart.
4. Notices: an Animated List (Magic UI) of notices arriving.
5. Timetable: a compact weekly grid.
6. Parent app: the phone screen, cropped.

One of the six is the highlighted blue card. Each card has a title, one sentence and an arrow link to its feature page. Cards lift slightly on hover.

### 4.6 Tabbed product deep dive (ref: Sasflo second block, list plus large panel)

On the start side, a vertical list of four selectable items (the active one is solid blue, like Sasflo's "Create Profile"): Attendance, Fees, Exams, Parents. On the end side, a large sky-gradient panel showing the matching product screen with two floating chips. Switching items animates the panel (crossfade and slight slide). Keyboard accessible (tabs pattern). On mobile, an accordion.

### 4.7 Time-saved calculator (ref: Fondo "See How Much R&D Cash You Could Claim")

Title: "See how much time **your teachers get back**". A two-panel card: inputs on the start side (number of classes, students per class, minutes a paper roll call takes, school days per month) with a slider and steppers; the result on the end side in a big blue panel ("about 46 hours a month back for teaching"), computed live with Number Ticker. Below, a slim bar: "Start with Hazri" and the demo button. The formula is simple and visible in a small "How we calculate" disclosure.

### 4.8 Comparison (ref: Fondo comparison table)

Title: "Registers and spreadsheets vs **Hazri**". A table with feature rows on the start side, a "Paper and Excel" column with red cross icons and a highlighted blue **Hazri** column with white check icons. Rows: attendance in one tap, automatic parent updates, fee ledger that cannot be silently edited, printed receipts, report cards generated, works in Urdu, every school's data separate, access by role. Compare against paper and spreadsheets only, never against named competitors.

### 4.9 Everything connected (ref: Relink "Seamless Integrations" hub)

Title: "One system. **Every part of the school.**" A diagram with the Hazri logo in the centre and the modules around it (Attendance, Fees, Exams, Timetable, Notices, Students, Staff, Parent app) as icon tiles, connected with animated lines (Magic UI Animated Beam). Use module icons, not third-party brand logos.

### 4.10 Urdu showcase (new, Hazri-specific)

A sky band. Title: "Made for **Urdu** too". The same parent screen shown twice side by side, in English and in Urdu (right to left), with a pill toggle that flips a single preview between languages. Three short facts underneath.

### 4.11 For every role (ref: Fondo "Easy Add Ons" horizontal cards)

Three wide cards stacked, each with text on one side (badge pill, title, two lines, a blue pill button) and a product visual on the other, alternating sides: owners and principals, teachers, office and accounts staff. Each links to its `/for/...` page.

### 4.12 Testimonials (ref: Fondo "Trusted by Bold Brands")

Render this section **only if** `src/content/testimonials.ts` has entries. Ship the file with an empty array and the typed shape `{ name, role, school, city, quote, photo? }`. Layout when filled: a carousel-free row of three cards, the centre one larger, with a quote mark in blue.

### 4.13 FAQ (ref: Relink FAQ)

Two columns: on the start side, the title "Frequently asked questions", one line of text, a "Contact us" button, and contact rows (email, WhatsApp, city) with icons. On the end side, an accordion of white rounded cards (one open at a time): data separation, Urdu support, phones and internet, how parents get access, importing existing records, training and support, what it costs. Add FAQ JSON-LD.

### 4.14 Final CTA

Part of the footer (section 3): the overlapping white CTA card with a Book a demo button.

## 5. Other pages

Every page uses the same system: a shorter sky hero (title, subtitle, CTA, one product visual), then three to six sections built from the home patterns above, mixed so pages do not look identical, then the footer.

- **`/features`:** hero with the dashboard; a grid of all modules (icon tile, title, line, mini visual); the hub diagram; the comparison table; the CTA.
- **Each `/features/*` page:** hero (two-tone title, the module's product screen in a device), three or four "how it works" blocks alternating text and visual with floating chips, a details grid of 6 to 9 small capability cards (icon and one line), an FAQ for the module, and links to two related features. Write real, specific copy:
  - Attendance: everyone starts present, tap the exceptions, late and leave, edit window and audit trail, daily and monthly summaries, parents see it the same day.
  - Fees: fee heads and plans, discounts and siblings, monthly challans, payments and receipts, an append-only ledger (corrections are reversals), dues and defaulter lists.
  - Exams: exam schedules, marks entry by subject, grading rules, positions, printable report cards, results for parents.
  - Students: admissions, guardians, sections and promotions, staff directory, roles and permissions, Excel import.
  - Timetable: periods and teachers, clashes prevented, a teacher's day view.
  - Notices: send to the whole school, a class or a section, read by parents in the app.
  - Parent app: attendance, dues and receipts, results, notices, Urdu, works on any Android phone.
- **`/for/owners`, `/for/teachers`, `/for/admin-staff`:** hero tailored to the role; "a day with Hazri" timeline; the three most relevant modules as cards with visuals; a role-specific FAQ; the CTA.
- **`/pricing`:** the Relink layout: title, monthly or yearly pill toggle, three plan cards (the middle one blue and marked "Most popular"), a feature comparison table, and the pricing FAQ. Plans, prices and features come from `src/config/pricing.ts`. The page and its nav link are shown only when `siteFlags.pricingPublished` is `true`.
- **`/security`:** hero with a shield and data-separation diagram; cards for data separation per school, access by role, encrypted connections, backups, audit trail, reporting a problem (`security@hazri.io`). Restate `docs/security.md` only.
- **`/about`:** hero with the meaning of the name (Hazri means attendance); the story; principles as cards; the team grid in Fondo's style (photo cards with name and role) rendered from `site.team` in `src/config/site.ts`, shown only when it has entries; the CTA.
- **`/contact`:** two columns. A form card (name, school, role, city, phone or WhatsApp, number of students, message) and an info column (email, WhatsApp, city, response time) with a small dashboard visual. Validation with Zod, form logic in `src/features/leads/`.
- **Legal pages:** a clean reading layout (narrow column, table of contents on the side on desktop).
- **404:** sky background, a large "404", a short line and links to Home and Features.

## 6. Content and copy

- Plain, confident, specific. Short sentences. Talk about the school day, not about "solutions" or "AI". No "seamless", "revolutionary", "empower", "next-gen", "all-in-one".
- All strings live in `messages/en.json` and `messages/ur.json`. Urdu is written naturally, reviewed for tone, and right to left.
- Fixtures use realistic Pakistani names, class names (Class 5-A, Grade 9 Blue), PKR amounts and dates. They are shown without captions.

## 7. RTL and accessibility

- Logical properties only (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`). Mirror arrows, device tilts, floating chip positions and slide directions in `ur`.
- WCAG 2.2 AA: contrast as in the token table, visible focus rings (2 px blue with offset), keyboard support for the navbar menus, tabs, accordion, calculator and register. Touch targets 44 px or larger.
- `prefers-reduced-motion`: no movement, show final states.
- Product UI built in code has sensible accessible names; purely decorative device frames are hidden from assistive technology.

## 8. Motion

- A small, consistent motion system in one module (`src/features/marketing/lib/motion.ts`): one spring for entrances, one easing for hovers, durations 150 to 450 ms.
- Section content enters with a subtle fade and 12 px rise (Magic UI Blur Fade or `motion`), once, when 20% visible.
- Signature moments only: hero device rise, floating chips, register interaction, notices list, calculator number, hub beams, tab switching.
- No scroll-jacking, no parallax on text, no infinite animations except the hub beams (which pause off-screen).

## 9. Components and dependencies

- **Allowed:** `motion`, shadcn primitives, `lucide-react`, react-hook-form, zod, and these Magic UI components restyled to our tokens: Blur Fade, Animated List, Number Ticker, Animated Beam, Grid Pattern, Dot Pattern, Safari, iPhone or Android device mocks, Interactive Hover Button, Border Beam (only on the highlighted pricing card).
- **Not allowed:** meteors, particles, globe, orbiting circles, confetti, rainbow or shimmer buttons, aurora or gradient text effects, marquee logo walls, Lottie, GSAP, Three.js, carousel libraries. Ask before adding anything else.
- Use 21st.dev for building blocks (navbar, mega menu, pricing toggle, accordion, stepper, tabs). Restyle every borrowed piece so the site looks like one system.

## 10. Technical rules (unchanged)

No `any`. Server Components by default; client components only at the leaves (register, calculator, tabs, menus, form, toggles). Pages are statically prerendered. Strings in messages files. Brand values from `src/config/site.ts`. Per-page metadata with `hreflang`, sitemap, robots, JSON-LD (Organization, WebSite, FAQ). Mobile LCP under 2.5 s and CLS under 0.1; reserve space for devices so nothing shifts. `format`, `lint`, `typecheck` and `build` pass before each commit. Conventional commits, never `--no-verify`.

## 11. Verification

For every page, in `en` and `ur`, at 375, 768, 1280 and 1536 px:

1. Screenshot with the Playwright MCP and **compare side by side with the references**. Ask: does this have the same depth, colour energy and polish as `01` to `04`? Does any section look like `00-current-build.png`? Fix what falls short, then screenshot again.
2. Run the taste-skill review on the screenshots and fix what it finds.
3. No horizontal scroll, no console errors, no missing translation keys, no layout shift.
4. Keyboard pass, axe check, reduced-motion check.
5. Report Lighthouse mobile for Home and one feature page, and route sizes from `next build`.

## 12. Phases (stop and show me screenshots after each)

1. **Plan:** your written breakdown of each reference, the token and font changes, the component list (including `product-ui`), the page and section map, and any question. Wait for my approval.
2. **Foundation:** tokens, fonts (remove Fraunces), navbar, footer with the giant wordmark, buttons, badges, card styles, the sky background, the motion module, and all `product-ui` screens on a style-guide page at `/[locale]/styleguide` (excluded from the sitemap and `noindex`).
3. **Home:** all sections in section 4.
4. **Feature pages:** `/features` and the seven feature pages.
5. **Role pages, pricing, security, about, contact, legal, 404.**
6. **Polish:** SEO, the full verification pass, removal of old unused marketing components, `docs/design-system.md` and `docs/architecture.md` updated.

## 13. Done means

- Side by side with the references, the site has comparable depth, colour and finish, and nothing looks like the current build.
- Blue accent used confidently; two-tone headlines; product UI in devices; floating chips; cards that always contain visuals; sky hero; deep-blue footer with the giant wordmark.
- Every page in section 3 exists in English and Urdu, correct in RTL.
- Accessibility, performance and code checks pass.
- `docs/rules.md` respected: no status labels, no data captions, no invented customer proof, no extra pages.
