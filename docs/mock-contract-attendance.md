# Mock contract: attendance

The attendance page (`/attendance`) reads and writes through the mock client in `src/lib/mock/attendance.ts`. Constants and types the browser needs are in `attendance-shared.ts`. The status rules and the seeded source are in `attendance-core.ts`; the school calendar is `calendar.ts`. The hazri-api slice replaces the client; the page only talks to `features/(app)/attendance/services/attendance.service.ts`.

One source feeds everything. The dashboard, Classes, Students and this page all read `attendance-core.ts`, so marking Class 4-B changes the dashboard's marked total, rate and not-marked count, the Classes attendance column, the by-section table and the students' 30-day figures. `src/lib/mock/attendance.test.ts` fails if today's counts (1,102 marked, 1,045 attended, 57 absent, 18 of 20 sections), the calendar, the register or the dashboard stop agreeing, and `students.test.ts` keeps the 94.1% 30-day average.

## Rules

- Statuses: `present`, `absent`, `late`, `leave`. Present and Late count as attended; Absent and Leave do not, and Leave is excused. A day's rate is attended divided by marked.
- A student counts from their admission date. Only school days count: not Sundays, not the holidays in `calendar.ts` (Labour Day, Eid ul-Adha, summer vacation, Independence Day, winter vacation).
- Records are derived from a seeded function of student and date, with an in-memory override map for edits and markings. Older months show a weekday dip for some sections.
- Constants: `LOW_SECTION` 0.9, `LOW_STUDENT` 0.75, `STREAK_DAYS` 3, `CUTOFF` 09:30 (after it an unmarked section is "Overdue"), `CORRECTION_WINDOW_DAYS` 0 (a teacher may change today only).

## Reads

All async. In development they wait 300 ms; `MOCK_SCENARIO=loading|error|empty` forces a state and `MOCK_NOW=2026-12-14T08:15` moves the clock.

| Method                                  | Returns                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `getDaySummary(date, scope)`            | rate, attended, marked, present, late, absent, leave, sections marked of total, or the non-school reason     |
| `getSectionDays(date, filters, scope)`  | one row per section: counts, rate, status (`ok`, `low`, `notMarked`), 10-day sparkline, marked by and at     |
| `getNotMarked(date, scope)`             | unmarked sections with the class teacher's contact and whether they are overdue                              |
| `getAtRisk(date, range, scope, limit)`  | students with a streak of 3 absent days or below the low line, with guardian contact                         |
| `getTrend(date, range, scope)`          | daily school-wide rate for `30d`, `term` or `year`, and the average                                          |
| `getWeekdayPattern(date, range, scope)` | average attendance for Monday to Saturday                                                                    |
| `getRoster(sectionId, date, scope)`     | students by roll with status (default present), note, edited flag, who marked, and whether the role can edit |
| `getRegister(sectionId, month, scope)`  | the monthly register: a code per student per day, totals per student and per day, and the month's average    |
| `getChildren(guardianId)`               | a parent's children, from the guardian links                                                                 |

## Mutations

Each returns `{ ok: true }` or `{ ok: false, error, detail? }`. Errors: `notFound`, `invalid`, `forbidden`, `notSchoolDay`, `future`, `windowClosed`, `reasonRequired`.

| Method                        | Rules                                                                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `saveSection(input, scope)`   | saves every student of a section for a date. Not on a non-school day or a future date. A teacher: own section, today only. Owner and principal: any past school day. Saving a marked day flags changed records as edited. |
| `correctRecord(input, scope)` | changes one record. A reason is required for any day other than today and is stored with the edit.                                                                                                                        |

## Permissions

`attendance.view`, `attendance.view_all`, `attendance.mark`, `attendance.edit_past`, `attendance.export`. Owner and principal hold all of them. A teacher holds view and mark and sees only their own sections. A student or parent holds view and sees a read-only calendar; a parent picks a child. The accountant has no attendance page. The UI hides what a role lacks; the API must enforce it.
