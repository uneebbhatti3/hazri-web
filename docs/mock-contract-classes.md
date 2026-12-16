# Mock contract: classes and sections

The classes page (`/classes`) reads and writes through the mock client in `src/lib/mock/classes.ts`. Types and constants the browser needs are in `src/lib/mock/classes-shared.ts`. The hazri-api slice replaces the client; the page only talks to `features/(app)/classes/services/classes.service.ts`.

The mock builds on the same school as the owner dashboard (`src/lib/mock/school.ts`), so counts reconcile by construction. `src/lib/mock/classes.test.ts` fails if they stop matching: 1,225 students, 1,045 of 1,102 present today (Class 4-B and Class 7-A not marked), and fees collected and billed for the month.

## IDs

- Class: `class-<n>` (Classes 1 to 10). A section's id is the school model's class id (`c-1-A`), stable and reused by students, attendance, timetable, exams and fees.

## Types

| Type          | Fields                                                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ClassRoom`   | `id`, `name`, `wing` (`primary`, `middle`, `secondary`), `order`                                                                                                                                                                                                                      |
| `SectionView` | `id`, `classId`, `className`, `wing`, `name`, `label`, `room`, `capacity`, `teacherId`, `teacherName`, `strength`, `boys`, `girls`, `status` (`over`, `full`, `near`, `available`), `marked`, `present`, `attendanceRate`, `billedPaisa`, `collectedPaisa`, `feeRate`, `duesStudents` |
| `ClassGroup`  | `ClassRoom` plus `sectionCount`, `students`, `capacity`, `rows: SectionView[]`                                                                                                                                                                                                        |
| `Filters`     | `q`, `wing` (or `all`), `status` (`all`, `noTeacher`, `over`, `nearFull`, `notMarked`), `sort` (`order`, `strength`, `attendance`, `fees`)                                                                                                                                            |
| `Scope`       | `role` (`owner`, `principal`, `teacher`), `teacherId`. A teacher only receives sections they lead or teach a subject in.                                                                                                                                                              |

Thresholds are named constants: `NEAR_FULL` = 0.9 (this file), `LOW_ATTENDANCE` = 0.9 (`school.ts`). Capacity is a whole number from 1 to 120 (`MAX_CAPACITY`).

## Reads

All async. In development they wait 300 ms, and `MOCK_SCENARIO=loading|error|empty` forces a state.

| Method                        | Returns                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| `getTerm()`                   | academic year, term                                                                   |
| `listClasses(filters, scope)` | `{ groups, matching, classCount }`, filtered and sorted on the server                 |
| `getSummary(scope)`           | classes, sections, students, average strength, capacity used, sections with a teacher |
| `getAttention(scope)`         | counts: no class teacher, over capacity, attendance not marked                        |
| `getStrengthByClass(scope)`   | students and capacity per class                                                       |
| `getSectionBrief(id)`         | `SectionView` or `null`                                                               |
| `getSectionOverview(id)`      | `SectionView` plus latest exam pass rate                                              |
| `getSectionStudents(id)`      | total and the first 8 students by roll number                                         |
| `getSectionSubjects(id)`      | subjects with the assigned teacher                                                    |
| `getSectionAttendance(id)`    | today's status and a 30-day trend                                                     |
| `getSectionFees(id)`          | `SectionView` (billed, collected, students with dues)                                 |
| `getFormOptions()`            | classes and teachers (with the section each already leads); fetched when a form opens |

## Mutations

Each returns `{ ok: true, id }` or `{ ok: false, error, detail? }`. Errors: `duplicate`, `notFound`, `hasSections`, `hasStudents`, `teacherBusy` (`detail` is the section the teacher already leads). The page adds `invalid` and `forbidden`.

| Method                                                                  | Rules                                                                                                |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `createClass({ name, wing, order, sections? })`                         | name unique, case-insensitive. `sections` creates `count` sections A, B, ... with a default capacity |
| `updateClass(id, { name, wing, order })`                                | same uniqueness                                                                                      |
| `deleteClass(id)`                                                       | only when the class has no sections                                                                  |
| `createSection({ classId, name, teacherId, room, capacity }, reassign)` | name unique within the class                                                                         |
| `updateSection(id, { name, teacherId, room, capacity }, reassign)`      | capacity below the current strength is allowed (the page warns)                                      |
| `deleteSection(id)`                                                     | only when the section has no students                                                                |
| `assignTeacher(id, teacherId \| null, reassign)`                        | a teacher leads one section; `teacherBusy` unless `reassign` is true                                 |

## Permissions

`classes.view`, `classes.manage`, `sections.manage`, `sections.assign_teacher`. Owner and principal hold all four. A teacher holds `classes.view` only. The UI hides actions the role lacks; the API must enforce them.
