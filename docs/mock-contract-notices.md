# Mock contract: notices

The notices page runs on a mock layer. The API replaces `src/lib/mock/notices.ts` and keeps the same shapes. The browser only talks to the feature's server actions (`src/features/(app)/notices/server/actions.ts`); every action checks the permission, as the API will.

## Hiding is not security

The UI hides what a role cannot use. The API must check the same permissions on every call. A reader must never receive a draft, a scheduled notice, a notice for another audience, or any reach and read data.

## Files

- `src/lib/mock/notices-shared.ts`: types, constants and pure helpers (status derivation, audience labels, reference labels).
- `src/lib/mock/notices-store.ts`: the store, seed data, recipients, reads and statistics.
- `src/lib/mock/notices.ts`: the client the UI calls (reads, changes, validation).
- `src/lib/mock/notices.test.ts`: tests, including that the dashboard's five recent notices reconcile.

## What a notice is

- Text in English and Urdu (at least one language, title up to 120 characters, text up to 2,000). A reader sees their own language and falls back to the other.
- Category, priority, "pin until it expires", an audience, an optional expiry date.
- Audience: groups (parents, students, teachers, other staff). Parents and students can be narrowed to selected sections; staff are always school-wide. Parents can be narrowed by dues ("overdue N days or more", `notices.target_by_dues`).
- A notice is visible on the notice board. Nothing is sent and nobody is notified.

## Status is derived

`draft` (no publish time), `scheduled` (publish time in the future), `published`, `expired` (expiry date passed), `archived` (unpublished). Order of checks: unpublished, no publish time, future, expiry, published. The page never stores a status.

## Reference numbers

`N-001`, `N-002`... A reference is assigned when a notice is first published or scheduled, so deleting a draft never leaves a gap. A draft has none and shows "—". Only a draft with no reference can be deleted.

## Reach and reads

- Reach counts a family once (keyed by the primary guardian), active students, and active staff. The compose form and the list use the same function.
- Reads are generated from a seed, and real reads (opening a notice) override them. Reads grow with the age of the notice. A few sections read slowly so the engagement chart has low bars.
- The signed-in mock readers (parent, student, teacher, accountant) have the last week's notices unread.
- Thresholds: under-read is a read rate below 60% after 48 hours on an important notice; a scheduled notice within 24 hours and a draft older than 7 days also need attention.

## Rules the API must keep

- Schedule in the future, expiry after the publish date, at least one group, sections when scoped, zero reach blocks publishing.
- A published notice can have its text, category, priority and pin corrected (marked "Edited", with a history event). Its audience and schedule are locked: duplicate it to change them.
- A scheduled notice cannot go back to a draft.
- The recipient export has name, phone and class only. It needs `notices.export_recipients`. Read status needs `notices.view_read_status`.

## Page URL

`/notices` with flat params: `q`, `status`, `category`, `audience`, `priority`, `from`, `to`, `by`, `sort`, `dir`, `page`, `pageSize`. Sheets: `?notice=<id>`, `?create=1`, `?edit=<id>`, `?create=1&dues=<bucket>`. Reader params: `q`, `category`, `unread=1`, `archived=1`, `page`.

## Dev switches

`MOCK_SCENARIO=error|empty|loading`, `MOCK_NOW`, `MOCK_ROLE` as for the other pages. Dev reads wait about 300 ms.

## Outside the notices feature

- Dashboard "Recent notices" reads the newest published notices for the role. The audience label comes from the audience structure: parents only is "Parents", staff only is "Staff", both is "Parents and staff".
- The owner's "Send a notice" quick action opens `/notices?create=1` and needs `notices.create`.
- Challans: the dues-by-age rows get "Notify these parents" for roles with `notices.target_by_dues`.
