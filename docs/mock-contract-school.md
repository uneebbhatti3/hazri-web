# School profile: mock contract

The UI talks to `src/lib/mock/school-profile.ts`. The API replaces it. Shared types, validation, completeness and masking live in `school-profile-shared.ts`, which has no mock imports.

## Client methods

Every method takes the caller's role and checks the same keys the API will.

| Method                                | Returns                  | Needs                                                                                                                                        |
| ------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `getBranding()`                       | `SchoolBranding`         | nothing (every signed-in role)                                                                                                               |
| `getSection(role, id)`                | section values or `null` | `school.view`; `registration` also `school.view_registration`; `bank` also `school.view_bank`                                                |
| `getCompleteness(role)`               | `Completeness` or `null` | `school.view`                                                                                                                                |
| `getAtGlance(role)`                   | `AtGlance` or `null`     | `school.view`                                                                                                                                |
| `getHistory(role, limit)`             | `HistoryItem[]` or null  | `school.view`; only sections the role may view                                                                                               |
| `getChallanHeader(role, months)`      | `ChallanHeader` or null  | `fees.view`                                                                                                                                  |
| `getPreviewBank(role)`                | `Bank` or `null`         | `school.view_bank`                                                                                                                           |
| `updateSection(role, id, input, ok?)` | `MutationResult`         | `school.update`; `registration` needs `school.update_registration`, `bank` needs `school.update_bank`. Those two also need `confirm = true`. |

Error codes: `forbidden`, `confirmNeeded`, `invalid` (with `errors` keyed by field; terms use `terms.<index>.<field>`).

## Branding read model

`SchoolBranding` carries the name, Urdu name, short name, tagline, logo, address block (English and Urdu), city, phone, email, website and signatory (name and title). It never carries registration, NTN or bank details. Everything that prints or shows the school's identity reads it.

## Rules the API must keep

- Phone and WhatsApp: `03XX-XXXXXXX` or `+92` forms, normalized on save. Other phones may be landlines.
- Website must be https. Established year: 1900 to the current year.
- Terms stay inside one academic year (starting in `startMonth`) and must not overlap.
- Logo: PNG, JPEG or WebP, at most 1 MB, content checked against its type. SVG is refused.
- Signatory defaults to the principal when left empty.
- Completeness is derived on every read, never stored.

## Audit

Every update writes a `school_updated` event with `changes: {field, before, after}[]`. Registration number, NTN and account number are masked to the last four characters (`•••• 1234`) in the event. Reveal on the page reads the value on demand and writes no event.

## Bank details and challans

The bank is versioned by month. An edit applies to challans of the current month and later; earlier months keep their details. The API should instead snapshot the bank on each challan when it is generated, which makes "affects only newly generated challans" exact. `getChallanHeader` is gated on `fees.view`, so a role that can print challans but has no `school.view_bank` still prints the bank block.

## Scenarios

`MOCK_SCENARIO=empty` gives a school with only the required fields: name, city and principal. Every print layout leaves out any line that is empty. `MOCK_SCENARIO=error` makes reads fail.
