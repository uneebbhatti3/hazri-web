# Mock contract: staff

The Staff page (`/staff`) has three views in one page: directory, attendance and leave. A member's profile is `/staff/[id]`. Both read and write through `src/lib/mock/staff.ts`. Types and constants the browser needs are in `src/lib/mock/staff-shared.ts`. The hazri-api slice replaces the client; the pages only talk to `features/(app)/staff/services/staff.service.ts`.

Everything that changes a person's status for a date (leave, attendance overrides, ended and added staff, the audit trail) lives in one store, `src/lib/mock/staff-status.ts`. `school.ts` reads it through a live `status` getter on each staff member, so the dashboard, the Timetable's away teachers and the Classes figures follow every change. `src/lib/mock/staff.test.ts` fails if the figures stop reconciling.

## Figures that must hold

| Figure                    | Value                                                               |
| ------------------------- | ------------------------------------------------------------------- |
| Active staff              | 60: 46 teachers and 14 others                                       |
| Today (Sat 12 Dec 2026)   | 52 in, 3 on leave, 5 absent                                         |
| On leave today            | Hamza Ahmed, Amna Chaudhry, Saima Rauf                              |
| Absent today              | Noor Chaudhry, Mahnoor Chaudhry, Usman Rauf, Ali Chaudhry, Ali Rauf |
| Uncovered absent teachers | 2, with the Timetable's substitute labels unchanged                 |
| Pending leave requests    | 3 (`lr-31`, `lr-32`, `lr-33`)                                       |
| Student to teacher ratio  | 1,225 students over 46 teachers                                     |
| Class teachers            | 18 of 20 sections; weekly periods per teacher match the Timetable   |
| Former staff              | 5, each with an end date and a reason                               |
| Principal                 | `o-01`, Ali Raza, counted as staff                                  |

## Status of a person on a date

`statusOn(id, date)` is the only rule: approved leave covering a school day gives On leave; otherwise the attendance record gives Present, Late or Absent; otherwise Not marked. Present and Late both count as in. Leave days count only on school days from `calendar.ts` (no Sundays or holidays).

## Leave

- Entitlements per year: casual 10, sick 8, annual 14, unpaid unlimited.
- A request is pending until someone else decides it. Nobody decides or records their own leave (`ownLeave`). Rejecting needs a comment.
- Approving is refused when it goes over the balance (`overBalance`), overlaps other leave (`overlap`) or has no school days (`noSchoolDays`).
- A request shows its cost: periods the person teaches on those days that no substitute covers, per day.

## Ending employment

Needs a date that is not in the future and a reason. It shows the impact first (sections left without a class teacher, weekly periods, pending leave withdrawn) but does not reassign anything. The person moves to former staff and keeps their history. Nobody ends their own employment (`ownEmployment`).

## Permissions

`staff.view`, `staff.leave` (decide and record leave), `staff.manage` (add, edit, end) and `staff.mark` (mark attendance). The owner and principal have all of them. Salary is returned only to the owner; for everyone else the client sends `salaryPaisa: 0`.

## Errors

Mutations return `{ ok: true, id }` or `{ ok: false, error, detail? }`. Codes: `notFound`, `invalid` (with `detail: "cnic"` for a duplicate CNIC), `ownLeave`, `notPending`, `overBalance`, `overlap`, `noSchoolDays`, `futureDate`, `notSchoolDay`, `ownEmployment`, `alreadyFormer`. A real API should keep these codes.

## URL state

`/staff`: `view=directory|attendance|leave`.

- Directory: `q, category, designation, department, type, status, today, flag, sort, dir, page, pageSize`.
- Attendance: `date, month, sub=day|register, status`.
- Leave: `status, type, month`.
- Overlays: `?add=1`, `?mark=1`, `?record=1` (with `staff=<id>`) and `?request=<id>`.

`/staff/[id]`: `tab=overview|employment|teaching|attendance|leave`. The teaching tab is for teachers only.

## Known limits

- Ended and added teachers are not added to or removed from the static Classes and Timetable teacher lists, so their lessons stay on those pages until the real API owns both.
- The store is in memory per server process. A restart returns it to the seeded data.
