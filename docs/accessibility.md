# Hazri: Accessibility

|             |                                                                                     |
| ----------- | ----------------------------------------------------------------------------------- |
| **Status**  | Draft v0.1                                                                          |
| **Updated** | 2026-12-04                                                                          |
| **Owners**  | Uneeb                                                                               |
| **Scope**   | Web app and marketing site now; mobile app later                                    |
| **Related** | [Design system](design-system.md) · [PRD](prd.md) · [Architecture](architecture.md) |

## 1. Standard and goal

**Target: WCAG 2.2 Level AA** across the marketing site, the logged-in app and the Urdu version.

This is not only about compliance. Hazri's users are teachers on shared or older phones, parents with varying literacy and bandwidth, and staff who use the product for hours every day. Accessible design (clear contrast, large touch targets, plain language, keyboard support) is also good design for all of them.

## 2. Principles for Hazri

1. **Equal quality in both languages.** Urdu with right-to-left layout is a first-class experience, not a translation layered on top.
2. **Never rely on colour alone.** Attendance status, fee status and errors always combine colour with text and an icon.
3. **Fast daily tasks must work with a keyboard, a touch screen and a screen reader.** Attendance marking is the benchmark.
4. **Plain language.** Short sentences, familiar words, no jargon. Errors say what happened and how to fix it.
5. **Build it in, don't bolt it on.** Accessibility is part of the definition of done for every component and page.

## 3. Requirements by area

| Area                    | Requirement                                                                                                     | WCAG                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------- |
| Text contrast           | 4.5:1 for normal text, 3:1 for large text (18 pt or 14 pt bold)                                                 | 1.4.3               |
| UI contrast             | 3:1 for input borders, icons that convey meaning, focus indicators, chart marks                                 | 1.4.11              |
| Colour                  | Status and errors never depend on colour alone                                                                  | 1.4.1               |
| Resize and reflow       | Usable at 200% text size and at 320 CSS px width without horizontal scrolling (except data tables, see below)   | 1.4.4, 1.4.10       |
| Text spacing            | Layout survives user-increased line, letter and word spacing                                                    | 1.4.12              |
| Keyboard                | Everything works with a keyboard, with a logical order and no traps                                             | 2.1.1, 2.1.2, 2.4.3 |
| Focus                   | Always visible, never hidden behind sticky headers or dialogs                                                   | 2.4.7, 2.4.11       |
| Skip link and landmarks | "Skip to content" link, one `main`, labelled `nav` landmarks, one `h1` per page, sensible heading order         | 2.4.1, 1.3.1        |
| Page titles             | Unique, descriptive, translated (for example `Attendance, Class 5-A \| Hazri`)                                  | 2.4.2               |
| Touch targets           | Minimum 24×24 CSS px (WCAG). **Hazri standard: 44×44 px on touch layouts**                                      | 2.5.8               |
| Dragging                | Any drag action has a click or tap alternative                                                                  | 2.5.7               |
| Forms                   | Visible labels, associated with inputs. Required fields marked in text. Correct `autocomplete`                  | 1.3.1, 1.3.5, 3.3.2 |
| Errors                  | Identified in text, tied to the field, announced to assistive technology, with a suggested fix                  | 3.3.1, 3.3.3        |
| Redundant entry         | Do not make users retype information already given in the same flow (for example guardian details for siblings) | 3.3.7               |
| Authentication          | No cognitive tests. Allow paste and password managers. Offer email-link or authenticator options                | 3.3.8               |
| Status messages         | Saved, error and loading messages announced without moving focus (live regions)                                 | 4.1.3               |
| Language                | `lang` on `<html>`. Mark text in another language with its own `lang`                                           | 3.1.1, 3.1.2        |
| Motion                  | Respect `prefers-reduced-motion`. No flashing content. Nothing essential depends on animation                   | 2.2.2, 2.3.1        |
| Consistent help         | Help and support appear in the same place on every page                                                         | 3.2.6               |
| Time limits             | Warn before a session expires and let users extend or recover their work                                        | 2.2.1               |

## 4. Urdu, RTL and mixed-language content

- `<html lang="ur" dir="rtl">` is set by the locale layout. Do not hard-code `lang="en"` anywhere.
- Use **logical** CSS and Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`). Physical `left` and `right` break RTL.
- **Mixed direction.** Names, phone numbers, emails, roll numbers and URLs inside Urdu text can reorder incorrectly. Wrap them in `<bdi>` (or set `dir="ltr"` for emails, phone numbers and codes):

  ```tsx
  <p>{t("contact")}: <bdi dir="ltr">{phone}</bdi></p>
  <span>{student.name}</span> {/* wrap user-entered names in <bdi> inside sentences */}
  ```

- **Digits.** Pick one numeral system per locale and apply it consistently through `next-intl` formatters. Pakistani users commonly read Western digits (0 to 9) in Urdu text, so confirm with pilot users before choosing Eastern Arabic-Indic digits.
- **Fonts and size.** Urdu in Naskh needs a larger line height than Latin (about 1.9 for body text). Do not set body text below 16 px. Test Nastaliq only for large headings, since it is hard to read in dense tables.
- **Icons that imply direction** (back arrows, chevrons, "next") mirror in RTL (`rtl:rotate-180`). Icons for real-world objects (clock, phone, calendar), checkmarks and logos do not mirror.
- **Screen readers.** Urdu speech support varies by screen reader and operating system. Keep visible labels short and unambiguous, and test with real devices early.
- **Translated accessible names.** `aria-label`, `alt`, page titles and error messages come from the message files in both languages.

## 5. Screen-specific requirements

### Attendance marking

- One row per student with the roll number, name and a **radio group** (Present, Absent, Late, Leave). Arrow keys move between options, Tab moves to the next student.
- Statuses show icon + text + colour. The selected state is visible without colour.
- A **Mark all present** button at the top, and a live summary ("38 present, 2 absent") announced politely.
- Row height and controls meet the 44 px touch standard. Works one-handed on a phone.
- Save feedback is announced. Failures keep the data on screen and offer retry.

### Data tables (students, fees, reports)

- Real `<table>` markup with `<caption>`, `<th scope>` and sortable headers announcing their state.
- On narrow screens either scroll the table inside a labelled, focusable container or reflow rows into cards. Do not hide columns without an alternative.
- Row actions are reachable by keyboard and have accessible names that include the row (for example "Edit Ayesha Khan"), not just "Edit".

### Forms and onboarding

- Group related fields with `fieldset` and `legend`. Show errors beside the field and in a summary at the top that receives focus after a failed submit.
- Support password managers and paste. Show a "show password" control.
- Multi-step flows show the step, allow going back and never lose entered data.

### Fees and receipts

- Amounts include the currency in text ("Rs 12,500"), not only a symbol or colour.
- Overdue and paid states use text and icon, not colour only.
- Receipts and vouchers shown on screen are real HTML. Any PDF export is tagged and has a reading order (checked before launch).

### Charts and reports

- Every chart has a text summary and a data-table alternative. Do not encode meaning with colour alone: use patterns, labels or direct annotations.

### Parent mobile experience

- Large type, clear labels, short sentences and one main action per screen.
- Works with browser zoom and larger system fonts.

## 6. Definition of done for components and pages

A component or page is **not done** until:

- [ ] It works with keyboard only, in order, with a visible focus indicator
- [ ] It has correct semantics (native elements first, ARIA only when necessary)
- [ ] Every control has an accessible name in English and Urdu
- [ ] Contrast meets the ratios in [design-system.md](design-system.md), in light and dark themes
- [ ] It is correct in RTL: no physical left/right classes, icons mirrored where needed
- [ ] Status and errors are not conveyed by colour alone
- [ ] Touch targets are at least 44×44 px on touch layouts
- [ ] It respects reduced motion
- [ ] It works at 200% zoom and 320 px width
- [ ] An automated axe check passes, and it was tried with a screen reader for any new interaction pattern

The pull request template carries the short version of this list.

## 7. Testing and tooling

| Layer              | Tool and practice                                                                                              | When                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------ |
| Linting            | The Next.js ESLint config already enables a subset of `jsx-a11y` rules. Keep lint at zero warnings             | Every commit and CI      |
| Automated checks   | `@axe-core/playwright` on key pages in both locales and both themes, added with the Playwright tests in `e2e/` | CI, once e2e exists      |
| Contrast           | Token pairs are checked when tokens change ([design-system.md](design-system.md))                              | On token change          |
| Keyboard pass      | Tab through every new page and flow, with no mouse                                                             | Every feature            |
| Screen reader pass | NVDA with Firefox or Chrome on Windows, TalkBack on Android. VoiceOver if an iPhone is available               | New patterns, each phase |
| Zoom and reflow    | 200% browser zoom and a 320 px viewport                                                                        | Every feature            |
| RTL review         | Visual pass in Urdu on mobile and desktop                                                                      | Every feature            |
| Real users         | Short usability session with a teacher and a parent using their own phones                                     | Before the pilot         |

Automated tools find only part of the problems. The manual passes are required.

## 8. Implementation notes

- **Prefer shadcn/Radix primitives.** They handle focus management, ARIA and keyboard behaviour. Wrap Radix-based components in Radix's direction provider for RTL.
- **Dialogs and menus** return focus to the trigger on close. Toasts use a polite live region.
- **Skip link** is the first focusable element in the app shell and marketing layout.
- **Do not remove the focus outline.** Restyle it using the token in the design system, with at least 3:1 contrast against its surroundings.
- **Animations** (Motion on the landing page) check `prefers-reduced-motion` and fall back to no movement. Mirror horizontal motion in RTL.
- **Images** have meaningful `alt` text or an empty `alt` when decorative. Student photos use the student's name as the alternative text in context.
- **Links vs buttons.** Links navigate, buttons act. Do not use a `div` with an `onClick`.

## 9. Known limitations and roadmap

- Offline and low-bandwidth behaviour are not yet designed.
- Tagged accessible PDF output for report cards is a later task ([PRD](prd.md), Phase 2).
- Urdu screen reader quality depends on third-party software. We test and document what works.
- The mobile app will need its own checks against platform accessibility guidelines.

## 10. Accessibility statement and feedback

Before launch, publish a short accessibility statement that states the WCAG 2.2 AA target, known gaps and a contact address (for example `accessibility@hazri.io`). Treat reports like bugs, with a priority and an owner.

## Change log

| Version | Date       | Change      |
| ------- | ---------- | ----------- |
| 0.1     | 2026-12-04 | First draft |
