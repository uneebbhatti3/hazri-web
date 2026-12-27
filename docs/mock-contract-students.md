# Mock contract: students

The students list (`/students`) and profile (`/students/[id]`) read and write through the mock client in `src/lib/mock/students.ts`. Constants and types the browser needs are in `src/lib/mock/students-shared.ts`. The hazri-api slice replaces the client; the pages only talk to `features/(app)/students/services/students.service.ts`.

The mock builds on the shared school (`src/lib/mock/school.ts`: students, invoices, withdrawals) and the Classes mock. Admitting, moving or withdrawing a student changes that shared school, so the dashboard and the Classes page follow. `src/lib/mock/students.test.ts` fails if the figures stop agreeing: 1,225 active students, boys and girls per section, unique roll numbers, 557 students with dues of Rs 1,572,900 in the four aging buckets, Rs 2,098,300 billed and Rs 1,067,700 collected this month, today's attendance per section, the 94.1% 30-day average, 11 admitted and 5 withdrawn this month.

## Thresholds

`LOW_ATTENDANCE_PERCENT` 0.75, `ABSENCE_STREAK` 3, `OVERDUE_30` 30, `OVERDUE_90` 90 (all in `students-shared.ts`).

## Types

| Type            | Fields                                                                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `StudentRow`    | `id`, `admissionNo`, `name`, `gender`, `sectionLabel`, `sectionId`, `classId`, `roll`, guardian name and phone, `attendance` (30 days), `today`, `streak`, `duesPaisa`, `overdueDays`, `status`, `isNew`, `incomplete`, `admittedOn` |
| `StudentDetail` | `StudentRow` plus `dob`, `address`, `previousSchool`, `medicalNotes`, `bForm`, `guardians` (primary first), `siblings`, `withdrawal`                                                                                                 |
| `GuardianView`  | `id`, `name`, `relation` (`father`, `mother`, `guardian`), `phone`, `altPhone`, `cnic`, `primary`. A guardian can have several children, which is how siblings are found.                                                            |
| `Filters`       | `q`, `class`, `section`, `status` (`active`, `new`, `withdrawn`), `fees`, `attendance`, `record`, `sort`, `dir`, `page`, `pageSize` (25, 50, 100)                                                                                    |
| `Scope`         | `role`, `teacherId`. A teacher only receives students in sections they lead or teach in.                                                                                                                                             |

Phone numbers are `03XX-XXXXXXX`. Mock numbers use the pattern `0300-NNNNNNN` and never belong to a real subscriber. B-form and CNIC values are fake patterns.

## Reads

All async. In development they wait 300 ms, and `MOCK_SCENARIO=loading|error|empty` forces a state.

| Method                                    | Returns                                                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `getSummary(scope)`                       | total, admitted and withdrawn this month, students with dues and total owed, low attendance, absence streaks, incomplete records |
| `listStudents(filters, scope)`            | one page of `StudentRow`, `total`, `page`, `pages`, `schoolTotal`. Filtering, sorting and paging happen here.                    |
| `exportStudents(filters, scope)`          | every row matching the filters, for the CSV. No B-form, CNIC or medical notes.                                                   |
| `getRowsByIds(ids, scope)`                | selected rows                                                                                                                    |
| `getEnrolmentTrend()`                     | admitted and withdrawn for each month of the academic year so far, and the net                                                   |
| `getWithdrawalReasons()`                  | withdrawals this academic year grouped by reason                                                                                 |
| `getStudent(id, scope)`                   | `StudentDetail`, or null when unknown or outside the scope                                                                       |
| `findGuardianByPhone(phone)`              | an existing guardian and their children, for linking siblings                                                                    |
| `findDuplicate(name, dob)`                | a student with the same name and date of birth                                                                                   |
| `getStudentAttendance(id)`                | this month's days with status, 30-day percentage, current streak, absences this year (estimated beyond the 30 days kept)         |
| `getStudentFees(id)`                      | billed and collected this month, dues, overdue days, last 10 payments                                                            |
| `getStudentResults(id)`                   | the last three exams with percentage and grade, and the latest exam's subject marks                                              |
| `getSectionOptions()` / `getNextRoll(id)` | sections with seats left, and the next free roll number                                                                          |

## Mutations

Each returns `{ ok: true, id, duesPaisa? }` or `{ ok: false, error, detail? }`. Errors: `notFound`, `invalid`, `duplicate`, `rollTaken`, `phoneTaken`, `alreadyWithdrawn`; the page adds `forbidden`. There is no hard delete.

| Method                                     | Rules                                                                                                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admitStudent(input)`                      | admission number generated; roll unique in the section; a guardian phone already in use needs `existingId` (link) or is refused; a same-name-and-birth student is refused unless `confirmDuplicate`. A full section is allowed. |
| `updateStudent(id, input)`                 | edits details and the primary guardian; every child of that guardian shows the new phone                                                                                                                                        |
| `changeSection(id, sectionId, roll)`       | takes effect today; roll unique in the new section                                                                                                                                                                              |
| `withdrawStudent(id, reason, date, notes)` | removes the student from the active register and all counts, records the withdrawal, and returns what they owed. Their bills leave the school totals.                                                                           |

## Permissions

`students.view`, `students.create`, `students.update`, `students.change_section`, `students.withdraw`, `students.view_fees`, `students.view_guardian_contact`, `students.view_sensitive`. Owner and principal hold all of them. A teacher reads students in their own sections, with contact details and no fees or sensitive fields. An accountant reads students with fees and contact details, and no attendance, results or sensitive fields. Students and parents have no Students page. The UI hides what a role lacks; the API must enforce it.
