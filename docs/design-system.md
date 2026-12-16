# Hazri: Design System

|             |                                                                                     |
| ----------- | ----------------------------------------------------------------------------------- |
| **Status**  | Draft v0.1                                                                          |
| **Updated** | 2026-12-04                                                                          |
| **Owners**  | Uneeb                                                                               |
| **Scope**   | Web app and marketing site. The mobile app will reuse tokens and principles         |
| **Related** | [Accessibility](accessibility.md) · [Architecture](architecture.md) · [PRD](prd.md) |

> **Brand identity is not decided yet [Open]** (logo, final brand colour). The palette below is a working default chosen to pass accessibility checks. Changing the brand colour later means changing a handful of tokens, not components.

## 1. Principles

1. **Calm and clear.** Schools are busy places. Quiet surfaces, strong hierarchy, no decoration that competes with the task.
2. **Fast for repeat work.** Teachers and clerks use it every day. Prioritise speed, density and shortcuts over novelty.
3. **Bilingual and RTL from the start.** Every pattern is designed for English and Urdu.
4. **Accessible by default.** Contrast, targets and focus are baked into tokens and components ([Accessibility](accessibility.md)).
5. **Light on bandwidth.** Few images, system-friendly fonts where possible, small JavaScript.
6. **Consistent.** One way to do each thing: one button style per intent, one table, one form layout.

## 2. Foundations

### 2.1 Colour tokens

Colours are **semantic tokens**, never raw hex values in components. Contrast ratios below were computed against the WCAG formula.

| Token                | Light     | Contrast (light)          | Dark      | Contrast (dark)           | Use                                 |
| -------------------- | --------- | ------------------------- | --------- | ------------------------- | ----------------------------------- |
| `background`         | `#FFFFFF` | n/a                       | `#0B1220` | n/a                       | Page background                     |
| `foreground`         | `#0F172A` | 17.85 on background       | `#E2E8F0` | 15.19 on background       | Body text                           |
| `muted`              | `#F1F5F9` | n/a                       | `#1E293B` | n/a                       | Secondary surfaces, table stripes   |
| `muted-foreground`   | `#475569` | 7.58 on bg, 6.92 on muted | `#94A3B8` | 7.30 on bg, 5.71 on muted | Secondary text                      |
| `border`             | `#CBD5E1` | 1.48 (decorative only)    | `#475569` | 2.47 (decorative only)    | Dividers and card edges             |
| `input`              | `#64748B` | 4.76 on background        | `#64748B` | 3.93 on background        | Form control borders (needs 3:1)    |
| `primary`            | `#0F766E` | 5.47 on background        | `#2DD4BF` | 10.06 on background       | Main actions, links, selected state |
| `primary-foreground` | `#FFFFFF` | 5.47 on primary           | `#042F2E` | 7.77 on primary           | Text on primary                     |
| `ring`               | `#0F766E` | 5.47 on background        | `#2DD4BF` | 10.06 on background       | Focus indicator                     |
| `success`            | `#15803D` | 5.02 on background        | `#4ADE80` | 10.74 on background       | Present, paid, saved                |
| `warning`            | `#B45309` | 5.02 on background        | `#FBBF24` | 11.22 on background       | Late, due soon, caution             |
| `danger`             | `#B91C1C` | 6.47 on background        | `#F87171` | 6.77 on background        | Absent, overdue, destructive        |
| `info`               | `#1D4ED8` | 6.70 on background        | `#60A5FA` | 7.36 on background        | Leave, informational                |

Rules:

- Text needs 4.5:1, large text and UI components need 3:1. Use `border` only for decoration. Use `input` for control borders.
- Status colours are used as text and icon colour on `background` or `muted`. If you add tinted badge backgrounds, **re-check every pair** before using them.
- Never use colour as the only signal. Status always includes an icon and a text label.

**Status mapping**

| Meaning           | Token              | Icon (lucide)        |
| ----------------- | ------------------ | -------------------- |
| Present, Paid     | `success`          | `check`              |
| Absent, Overdue   | `danger`           | `x`                  |
| Late, Due soon    | `warning`          | `clock`              |
| Leave, Info       | `info`             | `calendar` or `info` |
| Holiday, Inactive | `muted-foreground` | `minus`              |

**Implementation sketch** (Tailwind v4, in `src/styles/globals.css`, applied when shadcn is initialised):

```css
:root {
  --background: #ffffff;
  --foreground: #0f172a;
  --muted: #f1f5f9;
  --muted-foreground: #475569;
  --border: #cbd5e1;
  --input: #64748b;
  --primary: #0f766e;
  --primary-foreground: #ffffff;
  --ring: #0f766e;
  --success: #15803d;
  --warning: #b45309;
  --danger: #b91c1c;
  --info: #1d4ed8;
}

.dark {
  --background: #0b1220;
  --foreground: #e2e8f0;
  --muted: #1e293b;
  --muted-foreground: #94a3b8;
  --border: #475569;
  --input: #64748b;
  --primary: #2dd4bf;
  --primary-foreground: #042f2e;
  --ring: #2dd4bf;
  --success: #4ade80;
  --warning: #fbbf24;
  --danger: #f87171;
  --info: #60a5fa;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-ring: var(--ring);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-info: var(--info);
}
```

**Dark mode:** tokens are defined now so components are built correctly. Ship **light mode first**. Add a theme switch in Phase 2 using the `.dark` class. The scaffold's current `prefers-color-scheme` rule is replaced when tokens go in.

### 2.1.1 Current light palette (minimal)

This replaces the light values in the table and sketch above. The page is plain white with a cool grey for secondary surfaces, near-black for text and main actions, and one blue accent. `src/styles/globals.css` is the source of truth.

| Token              | Value     | On white | On muted (`#F6F7F8`) |
| ------------------ | --------- | -------- | -------------------- |
| `foreground`       | `#111827` | 17.74    | 16.54                |
| `muted-foreground` | `#4B5563` | 7.56     | 7.05                 |
| `primary`          | `#111827` | 17.74    | 16.54                |
| `highlight / ring` | `#2563EB` | 5.17     | 4.82                 |
| `input`            | `#6B7280` | 4.83     | 4.51                 |
| `success`          | `#15803D` | 5.02     | 4.68                 |
| `warning`          | `#B45309` | 5.02     | 4.68                 |
| `danger`           | `#B91C1C` | 6.47     | 6.03                 |
| `info`             | `#1D4ED8` | 6.70     | 6.25                 |
| `border`           | `#E5E7EB` | 1.24     | 1.15                 |

`border` is decorative only. White on `primary` is 17.74. The accent on `primary` is 3.43, which is enough for a focus ring but not for text.

### 2.2 Typography

| Role                | Latin (English)            | Urdu                                                     |
| ------------------- | -------------------------- | -------------------------------------------------------- |
| Interface and body  | Geist (already in the app) | Noto Naskh Arabic (already in the app)                   |
| Headings (optional) | Geist                      | Noto Nastaliq Urdu, large headings only, never in tables |
| Monospace (codes)   | Geist Mono                 | n/a                                                      |

| Step                    | Size (px) | Typical use                                 |
| ----------------------- | --------- | ------------------------------------------- |
| `text-sm`               | 14        | Dense tables, captions (English)            |
| `text-base`             | 16        | Body text. **Minimum for Urdu in dense UI** |
| `text-lg`               | 18        | Lead text, card titles                      |
| `text-xl`               | 20        | Section headings                            |
| `text-2xl`              | 24        | Page titles                                 |
| `text-3xl` / `text-4xl` | 30 / 36   | Marketing headings                          |

- Line height: about 1.5 for English, about **1.9 for Urdu** (already set for `:lang(ur)` in `globals.css`).
- Urdu text is one step larger than English in dense UI (use `text-base` where English uses `text-sm`).
- Line length 45 to 75 characters. Avoid ALL CAPS and justified text.
- Use `font-medium` or `font-semibold` for emphasis. Avoid italics, which render poorly in Urdu.

### 2.3 Spacing, shape, elevation

- **Spacing:** a 4 px base unit (Tailwind default scale). Common gaps: 8, 12, 16, 24, 32.
- **Radius:** `sm` 4 px (inputs, badges), `md` 8 px (buttons, cards), `lg` 12 px (dialogs), full for avatars.
- **Elevation:** prefer borders to shadows. Use a single light shadow for popovers and dialogs. No stacked shadows.
- **Z-index scale:** content 0, sticky header 10, dropdown/popover 20, dialog overlay 30, toast 40.

### 2.4 Layout and breakpoints

Mobile first, using Tailwind's default breakpoints (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).

- **App shell:** sidebar on the **start** side (left in English, right in Urdu), top bar with school switcher, language switcher and user menu. Below `md` the sidebar becomes a drawer. A bottom navigation bar for parents and teachers on phones is an option to test with pilot users.
- **Content width:** forms up to 640 px, reading content up to 720 px, tables and dashboards fill the available width up to about 1280 px.
- **Page header:** title, short description, primary action at the end side.

### 2.5 Motion

- Durations: 150 ms (hover, small), 200 ms (menus, dialogs), 300 ms (page and panel transitions). Easing `ease-out` for enter, `ease-in` for exit.
- Motion explains change. It never decorates the logged-in app. Richer animation (Motion) is for the marketing site only.
- All motion respects `prefers-reduced-motion`. Horizontal motion mirrors in RTL.

### 2.6 Iconography

- **lucide-react**, 20 px by default (16 px in dense tables, 24 px in navigation), stroke 1.5 to 2.
- Always pair an icon-only button with an accessible name and tooltip.
- **Mirror in RTL:** arrows, chevrons, back/forward, undo/redo, list indents, progress that fills left to right. **Do not mirror:** logos, checkmarks, clocks, phone, calendar, media play, numbers.

## 3. Components

### 3.1 Primitives (shadcn/ui, installed as needed)

Button, Input, Textarea, Label, Form (react-hook-form + Zod), Select, Checkbox, Radio group, Switch, Dialog, Alert dialog, Sheet, Dropdown menu, Popover, Tooltip, Tabs, Table, Card, Badge, Avatar, Skeleton, Empty, Progress, Input group, Separator, Calendar and Date picker, Command, Pagination, Breadcrumb, Sidebar, Toast (Sonner).

- **Use only shadcn components for UI primitives.** No native `<select>`, `<input>`, `<textarea>`, `<button>`, `<progress>` or `<table>`, and no hand-styled chips, cards, bars or empty messages. Use Select, Input, Textarea, Checkbox, Radio group, Switch, Button, Progress, Table, Badge, Card and Empty instead. If the one you need is missing, add it with `npx shadcn@latest add <name>` rather than building it by hand. Marketing-only effects (Magic UI) are the one exception.
- Every card that loads data has three designed states: a skeleton while loading, an `Empty` when there is nothing to show, and an error state with a retry.
- **In the app, shadcn components keep their default styling** (see `docs/rules.md` section 8). Only the landing page may restyle them.
- They live in `src/components/ui`. Edit them for tokens, RTL and accessibility, but keep the structure so upstream updates remain easy.
- After adding any shadcn component, **convert physical classes to logical ones** (`ml-` to `ms-`, `pl-` to `ps-`, `left-` to `start-`, `text-left` to `text-start`) and check it in Urdu.

### 3.2 Hazri components (to build)

| Component             | Location              | Purpose                                                              |
| --------------------- | --------------------- | -------------------------------------------------------------------- |
| `PageHeader`          | `components/layout`   | Title, description and actions for every page                        |
| `AppShell`, `Sidebar` | `components/layout`   | Navigation, school switcher, user menu                               |
| `LanguageSwitcher`    | `components/layout`   | Already in the scaffold; upgrade to a menu                           |
| `DataTable`           | `components/shared`   | Sortable, paginated, accessible table with empty and loading states  |
| `FormField`           | `components/shared`   | Label, control, hint and error wired together                        |
| `StatusBadge`         | `components/shared`   | Status with icon, text and colour (present, paid, overdue, ...)      |
| `EmptyState`          | `components/shared`   | Friendly explanation and next action                                 |
| `ConfirmDialog`       | `components/shared`   | Confirmation for destructive or irreversible actions                 |
| `MoneyText`           | `components/shared`   | PKR formatting through the locale                                    |
| `DateText`            | `components/shared`   | Locale-aware dates and school time zone                              |
| `AttendanceGrid`      | `features/attendance` | The core screen: student rows with status radio groups, bulk actions |
| `LedgerTable`         | `features/fees`       | Fee ledger with charges, payments, adjustments and reversals         |
| `SchoolSwitcher`      | `features/schools`    | Switch between schools for users who belong to several               |

Domain components belong in their feature folder. Only domain-agnostic components go in `components/shared`.

### 3.3 Every component defines

1. **Purpose** and when not to use it
2. **Variants** (using `class-variance-authority`)
3. **States:** default, hover, focus-visible, active, disabled, loading, error
4. **Behaviour:** keyboard and touch
5. **Content rules:** label length, truncation, Urdu text expansion
6. **Accessibility notes** and RTL notes

Allow about **30 to 40% more width for Urdu text** in buttons, tabs and labels, and never set fixed widths on text containers.

### 3.4 Buttons

| Variant       | Use                                                       |
| ------------- | --------------------------------------------------------- |
| `primary`     | One main action per view                                  |
| `secondary`   | Supporting actions                                        |
| `ghost`       | Low-emphasis actions, toolbars                            |
| `destructive` | Deletes or irreversible actions, always with confirmation |
| `link`        | Navigation inside text                                    |

Sizes: `sm` 32 px (desktop dense), `md` 40 px (default), `lg` 48 px (primary mobile actions). On touch layouts the hit area is at least 44 px. A button with an in-flight request shows a spinner and is disabled, and keeps its width.

### 3.5 Forms

- Labels above fields, always visible. Placeholder text is an example, never the label.
- Required fields are marked with text ("required" or its translation), not only an asterisk.
- Validation runs on blur and on submit. Errors appear beside the field in text and in a summary after a failed submit.
- One column on mobile, up to two on wide screens. Group with `fieldset` and `legend`.
- The primary action sits at the end side. Cancel sits before it.

### 3.6 Tables

- Sticky header for long tables. Zebra striping with `muted`.
- Numeric columns align to the end side with tabular numerals.
- Row actions in a final column. Bulk actions appear when rows are selected.
- Empty, loading (skeleton) and error states are designed, not left blank.

## 4. Content and voice

- **Plain, respectful, direct.** Write the way a helpful administrator speaks.
- **Sentence case** for headings, buttons and labels ("Mark all present", not "Mark All Present").
- **Buttons start with a verb:** "Save changes", "Record payment", "Send notice".
- **Errors say what happened and what to do:** "We couldn't save attendance. Check your connection and try again." Never blame the user.
- **Empty states** explain the value and offer the first action.
- **Confirmations** for destructive actions name the thing and the consequence ("Reverse this payment of Rs 12,500?").
- **Numbers and money:** "Rs 12,500" with thousands separators. Dates in an unambiguous format ("4 Dec 2026"). Use the formatters, not string building.
- **Avoid** jargon, abbreviations, idioms and humour that does not translate.

### Urdu glossary (draft)

Have native speakers and pilot schools review this list before it is final. Keep one agreed term per concept across the product.

| English    | Urdu (draft) |
| ---------- | ------------ |
| Attendance | حاضری        |
| Present    | حاضر         |
| Absent     | غیر حاضر     |
| Late       | تاخیر سے     |
| Leave      | رخصت         |
| Student    | طالب علم     |
| Teacher    | استاد        |
| Parent     | والدین       |
| Class      | جماعت        |
| Section    | سیکشن        |
| Fee        | فیس          |
| Receipt    | رسید         |
| Result     | نتیجہ        |
| Exam       | امتحان       |
| Timetable  | ٹائم ٹیبل    |
| Notice     | اطلاع        |
| Dashboard  | ڈیش بورڈ     |

## 5. How to add or change a component

1. Check whether an existing component or a shadcn primitive already does the job.
2. Build it with tokens only. No raw colours, no physical left/right classes.
3. Test in English and Urdu, light theme, keyboard only, at 320 px and at 200% zoom.
4. Add its states and variants, and update section 3.2 if it is shared.
5. Include screenshots (English and Urdu) in the pull request.

Storybook or a similar catalogue is optional and can be added once there are enough shared components to justify it.

## 6. Next steps

- [ ] Decide the brand colour and logo ([Open])
- [ ] Run `npx shadcn@latest init`, apply the tokens above, and convert the base components to logical properties
- [ ] Build `AppShell`, `PageHeader`, `FormField`, `DataTable` and `StatusBadge`
- [ ] Add an automated contrast check for the token pairs
- [ ] Review the Urdu glossary with native speakers

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
