# Mock contract: timetable

The timetable page (`/timetable`) reads and writes through the mock client in `src/lib/mock/timetable.ts`. Constants and types the browser needs are in `src/lib/mock/timetable-shared.ts`; "now" comes from `src/lib/mock/clock.ts`. The hazri-api slice replaces the client; the page only talks to `features/(app)/timetable/services/timetable.service.ts`.

The mock builds on the Classes mock (sections, rooms, the teacher of each subject per section) and the dashboard's staff list, so figures agree across pages. `src/lib/mock/timetable.test.ts` fails if a teacher is double-booked (apart from the one deliberate clash), if a slot's teacher differs from the Classes assignment, or if the dashboard's coverage figures stop matching the timetable.

## Time and days

- "Now" is the dashboard snapshot (Saturday 12 December 2026, 09:42). In development `MOCK_NOW=2026-12-14T08:15` moves it.
- School days are Monday to Saturday. Every day shares one bell schedule; Friday and Saturday run 6 periods, the others 8. A Sunday has no classes.
- Staff status (absent, on leave) is "today's" status, whatever date the clock gives.

## Thresholds

`WEEKLY_MIN` 16, `WEEKLY_MAX` 24, `DAILY_MAX` 6 (substitutions count toward a day), `MIN_PERIOD_MINUTES` 20. All are named constants in `timetable-shared.ts`.

## Types

| Type         | Fields                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BellPeriod` | `number` (lesson number, null for a break), `start`, `end`, `type` (`lesson`, `break`)                                                                 |
| Slot         | `sectionId`, `day`, `period`, `subject`, `teacherId` (null when unassigned)                                                                            |
| Substitution | `date`, `sectionId`, `day`, `period`, `substituteId`. Counts only toward that date.                                                                    |
| `Cell`       | one board cell: `state` (`normal`, `substitute`, `awayUncovered`, `clash`, `unassigned`, `free`, `empty`), short lines, a spoken `label`, and `issues` |
| `Board`      | `title`, `columns`, `rows`, `cells[row][column]` (null under a break)                                                                                  |
| `Coverage`   | a period today whose teacher is away: time, section, subject, teacher, reason (`absent`, `leave`), substitute, timing (`past`, `now`, `upcoming`)      |
| `Suggestion` | a free teacher for a slot: `sameSubject`, `periodsToday`, `weeklyLoad`, `wouldExceedDaily`                                                             |

## Reads

All async. In development they wait 300 ms, and `MOCK_SCENARIO=loading|error|empty` forces a state.

| Method                                          | Returns                                                                                                                                                        |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getBellSchedule()`                             | periods, periods per day, last updated                                                                                                                         |
| `getTodaySummary()`                             | phase (`lesson`, `break`, `before`, `ended`, `nonSchoolDay`), current and next period, sections in session, absent, on leave, uncovered periods, free teachers |
| `getCoverageToday()`                            | `Coverage[]`, uncovered first, then upcoming, then past                                                                                                        |
| `getSubstituteSuggestions(slot)`                | top 3 and all free teachers for a slot, ranked same subject, fewest periods that day, lightest week                                                            |
| `getHealth()`                                   | unassigned slots, clashes, teachers over the maximum, teachers under the minimum, subject mismatches                                                           |
| `getWorkload(all)`                              | periods a week per teacher (top 10, or all), with the minimum and maximum                                                                                      |
| `getTodayBoard()`                               | the school-wide grid for today, or null on a day without classes                                                                                               |
| `getSectionBoard(id)` / `getSectionSummary(id)` | one section's week, and its subjects with scheduled against required periods                                                                                   |
| `getTeacherBoard(id)` / `getTeacherSummary(id)` | one teacher's week, and their load, free periods, sections and class teacher of                                                                                |
| `getSections()` / `getTeachers()`               | the pickers                                                                                                                                                    |
| `getSlotOptions(slot)`                          | the section's subjects and each teacher's status in that slot (free, teaching a section, away)                                                                 |
| `coverFor(teacherId)`                           | for the dashboard: who covers an away teacher today and whether every period is covered (sync)                                                                 |

## Mutations

Each returns `{ ok: true }` or `{ ok: false, error, detail? }`. Errors: `notFound`, `invalid`, `teacherBusy` (`detail` is the section they are already in), `teacherAway`, `subjectNotInSection`, `overlap`, `order`, `tooShort`, `noLessons`; the page adds `forbidden`.

| Method                                                     | Rules                                                                                                            |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `editSlot({ sectionId, day, period, subject, teacherId })` | subject must be one of the section's; a teacher already teaching elsewhere then is refused                       |
| `clearSlot(slot)`                                          | also removes any substitute for it                                                                               |
| `assignSubstitute({ ...slot, substituteId })`              | substitute not away, not teaching and not covering another section in that period                                |
| `removeSubstitute(slot)`                                   | back to uncovered                                                                                                |
| `updateBellSchedule({ periods, perDay })`                  | in time order, no overlap, each period at least 20 minutes, at least one lesson. Slots keep their period number. |

## Permissions

`timetable.view`, `timetable.edit_slots`, `timetable.assign_substitute`, `timetable.manage_timings`. Owner and principal hold all four. A teacher, student or parent holds `timetable.view` only: a teacher sees their own week, a student or parent their section's. The UI hides actions the role lacks; the API must enforce them.
