import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { peekSections, peekSubjects } from "./classes.ts";
import * as db from "./exams.ts";
import {
  ExamsError,
  EXAMS_PERMISSIONS,
  type Actor,
  type ExamsPermission,
} from "./exams-shared.ts";
import { getSchool, examsNow, examDaysNow, needsAttention } from "./school.ts";
import { getStudentResults } from "./students.ts";

const staff = (
  role: Actor["role"],
  perms: readonly ExamsPermission[],
  extra: Partial<Actor> = {},
): Actor => ({
  role,
  staffId: "",
  studentIds: null,
  can: (p) => perms.includes(p),
  ...extra,
});
const owner = staff("owner", EXAMS_PERMISSIONS);
const principal = staff(
  "principal",
  EXAMS_PERMISSIONS.filter((p) => p !== "exams.unpublish"),
);
const teacherOf = (id: string) =>
  staff(
    "teacher",
    [
      "exams.view",
      "exams.enter_marks",
      "exams.edit_remarks",
      "exams.print_report_cards",
    ],
    { staffId: id },
  );

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (e) {
    if (e instanceof ExamsError) return e.code;
    throw e;
  }
  return null;
};

beforeEach(() => db.resetExamsStore());

describe("reconciliation with the dashboard and Students", () => {
  it("the November monthly test for classes 6 to 10: 562 of 618 passed, 90.9%", () => {
    const a = db.analysis(owner, "e-21");
    assert.equal(a.appeared, 618);
    assert.equal(a.passed, 562);
    assert.equal(Math.round(a.passRate * 1000) / 10, 90.9);
    assert.equal(a.absent, 0);
  });

  it("618 is who was enrolled on 24 November: 614 now, minus 5 admitted since, plus 9 who left since", () => {
    const school = getSchool();
    const upper = school.students.filter(
      (s) => Number(s.classId.split("-")[1]) >= 6,
    );
    assert.equal(upper.length, 614);
    const admittedSince = upper.filter(
      (s) => s.admittedOn > "2026-11-24",
    ).length;
    assert.equal(admittedSince, 5);
    assert.equal(db.analysis(owner, "e-21").appeared, 614 - admittedSince + 9);
  });

  it("the five dashboard exams keep their names, classes, dates and statuses", () => {
    db.ensureExams();
    const list = examsNow()
      .map((e) => [e.name, e.grades.join("-"), e.date, e.status].join("|"))
      .sort();
    assert.deepEqual(
      list,
      [
        "November monthly test|1-5|2026-11-25|ready",
        "November monthly test|6-10|2026-11-24|published",
        "Science practical|9-10|2026-12-05|ready",
        "Second term examination|1-10|2026-12-15|draft",
        "Urdu dictation|1-3|2026-12-17|draft",
      ].sort(),
    );
  });

  it("two results are ready to publish, and the calendar's exam days come from the papers", () => {
    db.ensureExams();
    assert.equal(needsAttention(getSchool()).resultsReady, 2);
    const days = examDaysNow();
    for (const d of ["2026-11-24", "2026-12-05", "2026-12-15", "2026-12-17"])
      assert.ok(days.includes(d), d);
  });

  it("the Ready to publish exams are fully marked; the Draft exams have no marks; the second term schedule is incomplete", () => {
    for (const id of ["e-22", "e-23"]) {
      const m = db.marksMatrix(owner, id);
      assert.equal(m.progress.done, m.progress.total);
      assert.ok(db.publishCheck(owner, id).ok);
    }
    for (const id of ["e-24", "e-25"])
      assert.equal(db.marksMatrix(owner, id).progress.done, 0);
    assert.ok(db.scheduleOf(owner, "e-24").complete < 10);
    assert.equal(db.scheduleOf(owner, "e-25").complete, 3);
    assert.ok(
      db
        .attentionItems(owner)
        .some((i) => i.kind === "schedule" && i.examId === "e-24"),
    );
  });

  it("the student's Results tab reads the same source", () => {
    const s = getSchool().students.find((x) => x.classId === "c-6-A")!;
    const tab = db.studentResults(s.id)!;
    const card = db.reportCard(owner, "e-21", s.id);
    const row = tab.exams.find((e) => e.id === "e-21")!;
    assert.equal(Math.round(row.percent * 1000) / 10, card.percent);
    assert.equal(typeof getStudentResults, "function");
  });
});

describe("marks and results", () => {
  it("no mark is above its paper total, and every mark has at most one decimal", () => {
    for (const id of ["e-21", "e-22", "e-23"]) {
      for (const section of db.resultSections(owner, id)) {
        const tab = db.tabulation(owner, id, section.id);
        for (const row of tab.rows)
          row.cells.forEach((c, i) => {
            if (c.marks === null) return;
            assert.ok(
              c.marks <= tab.papers[i]!.totalMarks,
              `${id} ${row.name}`,
            );
            assert.ok(Math.abs(c.marks * 10 - Math.round(c.marks * 10)) < 1e-9);
          });
      }
    }
  });

  it("a student passes only with the pass marks in every subject; an absent paper is a fail", () => {
    for (const section of db.resultSections(owner, "e-21")) {
      const tab = db.tabulation(owner, "e-21", section.id);
      for (const row of tab.rows) {
        const allPass = row.cells.every(
          (c, i) =>
            c.entered &&
            c.marks !== null &&
            c.marks >= tab.papers[i]!.passMarks,
        );
        if (row.result === "pass") assert.ok(allPass);
        if (row.result === "fail") assert.ok(!allPass);
        if (row.absentPapers > 0 && row.result !== "didNotAppear")
          assert.equal(row.result, "fail");
      }
    }
  });

  it("positions are by percentage, and ties share a position", () => {
    const rows = db
      .tabulation(owner, "e-21", "c-9-A")
      .rows.filter((r) => r.positionSection !== null);
    assert.ok(rows.length > 10);
    const sorted = [...rows].sort(
      (a, b) => a.positionSection! - b.positionSection!,
    );
    let last = 0;
    sorted.forEach((r, i) => {
      if (i > 0 && sorted[i - 1]!.percent === r.percent)
        assert.equal(r.positionSection, last);
      else {
        last = i + 1;
        assert.equal(r.positionSection, last);
      }
      if (i > 0) assert.ok(sorted[i - 1]!.percent >= r.percent);
    });
  });

  it("two students with the same percentage share a position and the next one skips", () => {
    const sheet = db.marksSheet(owner, "e-25", "c-1-A", "Urdu");
    const marks = sheet.rows.map((r, i) => ({
      pupilId: r.pupilId,
      marks: i < 2 ? 18 : i === 2 ? 12 : 15,
    }));
    db.saveMarks(owner, {
      examId: "e-25",
      sectionId: "c-1-A",
      subject: "Urdu",
      entries: marks,
      complete: false,
    });
    const tab = db.tabulation(owner, "e-25", "c-1-A");
    // 18, 18, 12, 15: the two 18s share first place, the 15s follow and the 12 is last.
    assert.deepEqual(
      tab.rows.slice(0, 4).map((r) => r.positionSection),
      [1, 1, tab.rows.length, 3],
    );
  });

  it("one absent paper counts as 0 and a fail; absent from every paper did not appear", () => {
    const sheet = db.marksSheet(owner, "e-25", "c-2-A", "Urdu");
    const [a, b] = sheet.rows;
    db.saveMarks(owner, {
      examId: "e-25",
      sectionId: "c-2-A",
      subject: "Urdu",
      entries: [
        { pupilId: a!.pupilId, marks: null },
        { pupilId: b!.pupilId, marks: 18 },
      ],
      complete: false,
    });
    const tab = db.tabulation(owner, "e-25", "c-2-A");
    assert.equal(
      tab.rows.find((r) => r.pupilId === a!.pupilId)!.result,
      "didNotAppear",
    );
    assert.equal(
      tab.rows.find((r) => r.pupilId === b!.pupilId)!.result,
      "pass",
    );
  });
});

describe("entering marks", () => {
  const section = "c-3-A";
  const subject = "Urdu";
  const teacherId = () =>
    peekSubjects(peekSections().find((s) => s.id === section)!).find(
      (s) => s.name === subject,
    )!.teacherId;

  it("a teacher enters marks for their own subject-section only", () => {
    const t = teacherOf(teacherId());
    const sheet = db.marksSheet(t, "e-25", section, subject);
    assert.equal(sheet.canEdit, true);
    const entries = sheet.rows.map((r) => ({ pupilId: r.pupilId, marks: 15 }));
    assert.equal(
      db.saveMarks(t, {
        examId: "e-25",
        sectionId: section,
        subject,
        entries,
        complete: true,
      }).changed,
      entries.length,
    );
    const other = teacherOf("t-99");
    assert.equal(
      codeOf(() =>
        db.saveMarks(other, {
          examId: "e-25",
          sectionId: section,
          subject,
          entries,
          complete: false,
        }),
      ),
      "EXAMS_NOT_YOURS",
    );
    assert.equal(db.marksSheet(other, "e-25", section, subject).canEdit, false);
  });

  it("rejects a mark above the total, a second decimal place, and an incomplete 'mark complete'", () => {
    const sheet = db.marksSheet(owner, "e-25", section, subject);
    const first = sheet.rows[0]!.pupilId;
    const base = {
      examId: "e-25",
      sectionId: section,
      subject,
      complete: false,
    };
    assert.equal(
      codeOf(() =>
        db.saveMarks(owner, {
          ...base,
          entries: [{ pupilId: first, marks: 21 }],
        }),
      ),
      "EXAMS_MARKS_RANGE",
    );
    assert.equal(
      codeOf(() =>
        db.saveMarks(owner, {
          ...base,
          entries: [{ pupilId: first, marks: 10.25 }],
        }),
      ),
      "EXAMS_MARKS_RANGE",
    );
    assert.equal(
      codeOf(() =>
        db.saveMarks(owner, {
          ...base,
          complete: true,
          entries: [{ pupilId: first, marks: 10 }],
        }),
      ),
      "EXAMS_INCOMPLETE",
    );
  });

  it("the exam becomes Ready to publish when the last subject-section is complete", () => {
    const m = db.marksMatrix(owner, "e-25");
    for (const row of m.rows)
      for (const cell of row.cells) {
        if (cell.state === "none") continue;
        const sheet = db.marksSheet(owner, "e-25", row.sectionId, cell.subject);
        db.saveMarks(owner, {
          examId: "e-25",
          sectionId: row.sectionId,
          subject: cell.subject,
          entries: sheet.rows.map((r) => ({ pupilId: r.pupilId, marks: 14 })),
          complete: true,
        });
      }
    assert.equal(db.getExamRow(owner, "e-25").status, "ready");
    assert.ok(db.auditEvents("e-25").some((a) => a.action === "ready"));
  });
});

describe("publishing", () => {
  it("is blocked while marks are missing", () => {
    assert.equal(db.publishCheck(owner, "e-24").marks.ok, false);
    assert.equal(
      codeOf(() => db.publish(owner, "e-24")),
      "EXAMS_INCOMPLETE",
    );
  });

  it("publishing the Science practical updates the dashboard, the lists and the latest result", () => {
    db.publish(owner, "e-23");
    assert.equal(db.getExamRow(owner, "e-23").status, "published");
    assert.equal(needsAttention(getSchool()).resultsReady, 1);
    assert.equal(examsNow().find((e) => e.id === "e-23")!.status, "published");
    assert.equal(db.examSummary(owner).latest!.id, "e-23");
    assert.equal(db.examSummary(owner).ready, 1);
  });

  it("a correction after Ready to publish needs a reason, which is recorded; unpublish is the owner's", () => {
    db.publish(owner, "e-23");
    const section = db.resultSections(owner, "e-23")[0]!.id;
    const target = db.marksSheet(owner, "e-23", section, "Physics").rows[0]!;
    const base = {
      examId: "e-23",
      sectionId: section,
      subject: "Physics",
      entries: [{ pupilId: target.pupilId, marks: 1 }],
      complete: false,
    };
    assert.equal(
      codeOf(() => db.saveMarks(owner, base)),
      "EXAMS_REASON_REQUIRED",
    );
    db.saveMarks(owner, { ...base, reason: "Marked against the wrong paper" });
    assert.equal(
      db.auditEvents("e-23").find((a) => a.action === "correct")!.reason,
      "Marked against the wrong paper",
    );
    assert.equal(
      codeOf(() => db.unpublish(principal, "e-23", "Needs rechecking")),
      "EXAMS_FORBIDDEN",
    );
    assert.equal(
      codeOf(() => db.unpublish(owner, "e-23", "no")),
      "EXAMS_REASON_REQUIRED",
    );
    db.unpublish(owner, "e-23", "Needs rechecking");
    assert.equal(db.getExamRow(owner, "e-23").status, "ready");
  });
});

describe("schedule and exams", () => {
  it("rejects dates that are not school days, clashes in a class, and a duplicate name in a term", () => {
    const base = {
      name: "Surprise test",
      type: "quiz" as const,
      term: 2 as const,
      grades: [4],
      startDate: "2026-12-14",
      endDate: "2026-12-16",
      autoFill: false,
    };
    assert.equal(
      codeOf(() => db.createExam(owner, { ...base, startDate: "2026-12-13" })),
      "EXAMS_DATE_NOT_SCHOOL_DAY",
    );
    assert.equal(
      codeOf(() => db.createExam(owner, { ...base, endDate: "2026-12-12" })),
      "EXAMS_DATE_ORDER",
    );
    assert.equal(
      codeOf(() =>
        db.createExam(owner, { ...base, name: "second term examination" }),
      ),
      "EXAMS_NAME_TAKEN",
    );
    const exam = db.createExam(owner, base);
    const paper = {
      grade: 4,
      subject: "Urdu",
      date: "2026-12-15",
      start: "09:30",
      durationMin: 60,
      totalMarks: 20,
      passMarks: 8,
    };
    // Class 4 has a second term paper at 09:00 on 15 December.
    assert.equal(
      codeOf(() => db.addPaper(owner, exam.id, paper)),
      "EXAMS_PAPER_CLASH",
    );
    assert.equal(
      codeOf(() =>
        db.addPaper(owner, exam.id, { ...paper, date: "2026-12-13" }),
      ),
      "EXAMS_DATE_NOT_SCHOOL_DAY",
    );
    db.addPaper(owner, exam.id, {
      ...paper,
      date: "2026-12-16",
      start: "13:00",
    });
    assert.equal(db.scheduleOf(owner, exam.id).classes[0]!.papers.length, 1);
  });

  it("auto-fill gives every class its missing subjects on school days, and running it twice adds nothing", () => {
    assert.ok(db.autoFill(owner, "e-24") > 0);
    const view = db.scheduleOf(owner, "e-24");
    assert.equal(view.complete, 10);
    for (const c of view.classes)
      for (const p of c.papers)
        assert.notEqual(new Date(`${p.date}T12:00:00Z`).getUTCDay(), 0);
    assert.equal(db.autoFill(owner, "e-24"), 0);
  });

  it("delete is for a Draft exam with no marks only", () => {
    assert.equal(
      codeOf(() => db.deleteExam(owner, "e-22")),
      "EXAMS_HAS_MARKS",
    );
    db.deleteExam(owner, "e-25");
    assert.equal(
      codeOf(() => db.getExamRow(owner, "e-25")),
      "EXAMS_NOT_FOUND",
    );
    assert.equal(
      examsNow().some((e) => e.id === "e-25"),
      false,
    );
  });
});

describe("analysis and access", () => {
  it("analysis counts add up and students needing attention failed two or more subjects", () => {
    const a = db.analysis(owner, "e-21");
    assert.equal(
      a.grades.reduce((n, g) => n + g.count, 0),
      a.appeared,
    );
    assert.equal(a.passed + a.failed, a.appeared);
    assert.ok(a.attention.length > 0);
    for (const s of a.attention) assert.ok(s.failed.length >= 2);
    assert.equal(a.previous?.id, "e-19");
    assert.ok(a.sections.some((s) => s.low));
    assert.ok(a.subjects.some((s) => s.weak));
  });

  it("a teacher has no analysis and sees results only for their own class", () => {
    const sec = peekSections().find(
      (s) => s.teacherId && Number(s.id.split("-")[1]) >= 6,
    )!;
    const t = teacherOf(sec.teacherId!);
    assert.equal(
      codeOf(() => db.analysis(t, "e-21")),
      "EXAMS_FORBIDDEN",
    );
    const other = peekSections().find(
      (s) => s.teacherId !== sec.teacherId && Number(s.id.split("-")[1]) >= 6,
    )!;
    assert.equal(
      codeOf(() => db.tabulation(t, "e-21", other.id)),
      "EXAMS_FORBIDDEN",
    );
    assert.ok(db.tabulation(t, "e-21", sec.id).rows.length > 0);
  });

  it("a parent sees only published results of their own children", () => {
    const [child, stranger] = getSchool().students.filter(
      (s) => s.classId === "c-6-A",
    );
    const parent = staff("parent", ["exams.view_own_result"], {
      studentIds: [child!.id],
    });
    const list = db.myResults(parent);
    assert.ok(list.length > 0);
    assert.ok(
      list.every(
        (r) => r.exam.status === "published" && r.pupilId === child!.id,
      ),
    );
    assert.equal(
      codeOf(() => db.reportCard(parent, "e-21", stranger!.id)),
      "EXAMS_FORBIDDEN",
    );
    assert.equal(
      codeOf(() => db.reportCard(parent, "e-22", child!.id)),
      "EXAMS_NOT_PUBLISHED",
    );
    assert.equal(
      codeOf(() => db.listExams(parent, db.DEFAULT_FILTERS)),
      "EXAMS_FORBIDDEN",
    );
  });
});

describe("scale", () => {
  it("5,000 extra students: the tabulation and analysis stay quick", () => {
    const school = getSchool();
    const before = school.students.length;
    const extra = Array.from({ length: 5000 }, (_, i) => ({
      id: `s-t${i}`,
      index: 90_000 + i,
      name: `Temp Student ${i}`,
      roll: String(i % 90).padStart(3, "0"),
      classId: school.classes[(i % 10) + 10]!.id,
      guardianPhone: "0300-0000000",
      joinedMonth: 0,
      gender: "male" as const,
      admittedOn: "2020-04-01",
    }));
    school.students.push(...extra);
    school.version++;
    try {
      const t0 = Date.now();
      const a = db.analysis(owner, "e-20");
      db.tabulation(owner, "e-20", school.classes[10]!.id);
      const ms = Date.now() - t0;
      assert.ok(a.appeared > 5000);
      assert.ok(ms < 4000, `${ms} ms`);
      const again = Date.now();
      db.analysis(owner, "e-20");
      assert.ok(Date.now() - again < 300, "cached");
    } finally {
      school.students.splice(before, extra.length);
      school.version++;
    }
  });
});
