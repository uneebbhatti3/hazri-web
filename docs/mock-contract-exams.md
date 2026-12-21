# Exams and results: client contract

The exams pages talk to one service, `src/features/(app)/exams/services/exams.service.ts`. Today it calls server actions over the data layer in `src/lib/mock/exams.ts`. When the API is ready, only the service file changes. The types are in `src/lib/mock/exams-shared.ts`.

Every call returns `ExamsResult<T>`: `{ ok: true, value }` or `{ ok: false, code, detail, field?, count? }`. A refused call changes nothing.

## Calls

| Service method                                            | Purpose                                                                              | Permission                                   |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------- |
| `createExam(input)`                                       | Create an exam. `autoFill` adds one paper per subject.                               | `exams.create`                               |
| `updateExam(id, input)`                                   | Rename, change classes or dates. Not after publishing.                               | `exams.update`                               |
| `deleteExam(id)`                                          | Delete an exam that has no marks.                                                    | `exams.delete`                               |
| `addPaper(examId, input)` / `updatePaper` / `removePaper` | Edit the schedule of a Draft exam.                                                   | `exams.schedule`                             |
| `autoFill(examId)`                                        | Add a paper for every missing subject. Safe to repeat.                               | `exams.schedule`                             |
| `marksSheet(examId, sectionId, subject)`                  | Load one subject-section for entry.                                                  | `exams.view`                                 |
| `saveMarks(input)`                                        | Save marks. `marks: null` means absent. `complete: true` needs every student filled. | `exams.enter_marks` or `exams.correct_marks` |
| `saveRemark(examId, pupilId, text)`                       | The class teacher's remark.                                                          | `exams.edit_remarks`                         |
| `publishCheck(examId)`                                    | The checklist before publishing.                                                     | `exams.view`                                 |
| `publish(id)`                                             | Ready to published. Nothing is sent to anyone.                                       | `exams.publish`                              |
| `unpublish(id, reason)`                                   | Published back to Ready. Reason of 5 or more characters.                             | `exams.unpublish`                            |
| `reportCard(examId, pupilId)`                             | One report card.                                                                     | `exams.view` or `exams.view_own_result`      |
| `print(job)`                                              | Documents for printing: cards, gazette, date sheet.                                  | by document                                  |
| `exportCsv(filters)`                                      | The overview as CSV.                                                                 | `exams.view`                                 |

Pages read through the data layer directly on the server: `listExams`, `examSummary`, `attentionItems`, `performanceTrend`, `scheduleOf`, `marksMatrix`, `resultSections`, `tabulation`, `analysis`, `myResults`. Lists are server-paginated (`page`, `pageSize` 10, 25 or 50).

## Rules the API must keep

- Status moves Draft, Ready, Published. An exam becomes Ready by itself when the last subject-section is marked complete.
- A teacher enters marks only for their own subject-sections, and only while the exam is Draft. Owner and principal may correct at any time. After Draft a correction needs a reason, and it is written to the audit trail with who and when.
- Marks are 0 to the paper total with at most one decimal. Grading is read-only here: pass at 40 percent, bands A+ 90, A 80, B 70, C 60, D 50, E 40, F below.
- Positions are by percentage; tied students share a position and the next position is skipped.
- Publishing needs status Ready, every mark entered, no invalid mark and grading settings present.
- Students and parents see only published exams and only their own children's cards. An unpublished or unknown id is a not-found for them.
- Provisional report cards (unpublished, or with marks missing) are for owner and principal. A class teacher prints published cards of their own section.

## Errors

| Code                        | HTTP | Meaning                                               |
| --------------------------- | ---- | ----------------------------------------------------- |
| `EXAMS_FORBIDDEN`           | 403  | The role cannot do this.                              |
| `EXAMS_NOT_FOUND`           | 404  | The record does not exist.                            |
| `EXAMS_INVALID`             | 422  | A field is not valid (`field` names it).              |
| `EXAMS_NAME_TAKEN`          | 409  | The name is used in this term.                        |
| `EXAMS_DATE_NOT_SCHOOL_DAY` | 422  | Not a school day.                                     |
| `EXAMS_DATE_ORDER`          | 422  | End before start.                                     |
| `EXAMS_PAPER_CLASH`         | 409  | The class has another paper at that time.             |
| `EXAMS_MARKS_RANGE`         | 422  | A mark is outside the total (`field` is the student). |
| `EXAMS_LOCKED`              | 409  | A teacher cannot change marks after Draft.            |
| `EXAMS_REASON_REQUIRED`     | 422  | A correction or unpublish needs a reason.             |
| `EXAMS_NOT_YOURS`           | 403  | A teacher's subject-section belongs to someone else.  |
| `EXAMS_INCOMPLETE`          | 409  | Marking complete with students unfilled (`count`).    |
| `EXAMS_HAS_MARKS`           | 409  | Deleting an exam that has marks.                      |
| `EXAMS_NOT_PUBLISHED`       | 409  | A student asked for an unpublished result.            |
| `EXAMS_BAD_STATE`           | 409  | The exam is in the wrong state for this call.         |

## Permissions

Thirteen keys: `exams.view`, `create`, `update`, `delete`, `schedule`, `enter_marks`, `correct_marks`, `publish`, `unpublish`, `view_analysis`, `print_report_cards`, `edit_remarks`, `view_own_result`.

| Role            | Keys                                                        |
| --------------- | ----------------------------------------------------------- |
| Owner           | all                                                         |
| Principal       | all except `exams.unpublish`                                |
| Teacher         | `view`, `enter_marks`, `edit_remarks`, `print_report_cards` |
| Student, parent | `view_own_result`                                           |
| Accountant      | none                                                        |

## Print

Printing uses print styles only. The page renders a job into `#print-root` and calls the browser's print dialog. Report cards are A4 portrait, one per page. The gazette and date sheet are A4 landscape. More than 100 pages asks for confirmation. Text follows the locale, including right to left.

## Development switches

- `MOCK_ROLE`: act as owner, principal, teacher, student, parent or accountant.
- `MOCK_NOW`: set today's date (for example to move an exam into overdue).
- `MOCK_LATENCY`: milliseconds added to every call, 300 by default; `0` turns it off.
- `MOCK_SCENARIO=loading|error|empty`: put every part of the exams pages in that state.

## Data notes

- The seed has 10 exams. The latest published result is 562 of 618 students, 90.9 percent.
- 618 is the enrolled count on 24 November 2026: 614 now, less 5 admitted since, plus 9 withdrawn since. The withdrawal dates and classes in the Students data were adjusted so that this holds. Monthly totals are unchanged.
- Aggregates (tabulation, class averages, analysis) are cached for each exam and cleared on any mutation.
- The marks of a Draft exam are generated deterministically for completed subject-sections; nothing is random.
