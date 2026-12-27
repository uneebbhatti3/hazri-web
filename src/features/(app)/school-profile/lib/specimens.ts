// Fictional records the Documents preview fills the real print layouts with.
// They are fixed, not read from the school, so a role without Fees access sees no fee data.
import type { ReportCard } from "@/lib/mock/exams-shared";
import {
  toRupees,
  type ChallanDetail,
  type ReceiptDetail,
} from "@/lib/mock/fees-shared";
import type { Detail } from "@/lib/mock/notices-shared";

export function challanSpecimen(month: string, today: string): ChallanDetail {
  const tuition = toRupees(450000);
  const activities = toRupees(50000);
  const total = toRupees(500000);
  return {
    id: "specimen-challan",
    number: "CH-0001",
    studentId: "specimen-student",
    student: "Ayesha Khan",
    roll: "07",
    sectionId: "specimen-section",
    section: "6-A",
    grade: 6,
    guardianPhone: "0300-0000000",
    month,
    dueOn: `${today.slice(0, 7)}-10`,
    amountRupees: total,
    paidRupees: toRupees(0),
    balanceRupees: total,
    status: "unpaid",
    overdueDays: 0,
    lines: [
      { id: "tuition", kind: "head", amountRupees: tuition },
      { id: "activities", kind: "head", amountRupees: activities },
    ],
    payments: [],
    history: [],
    siblings: [],
  };
}

export function receiptSpecimen(today: string): ReceiptDetail {
  return {
    number: "RC-0001",
    paidAt: `${today}T10:30:00+05:00`,
    method: "cash",
    reference: null,
    by: "Front desk",
    status: "valid",
    amountRupees: toRupees(500000),
    student: "Ayesha Khan",
    studentId: "specimen-student",
    section: "6-A",
    more: 0,
    allocations: [
      {
        challanId: "specimen-challan",
        challanNumber: "CH-0001",
        studentId: "specimen-student",
        student: "Ayesha Khan",
        section: "6-A",
        month: today.slice(0, 7),
        amountRupees: toRupees(500000),
      },
    ],
    voided: null,
  };
}

export function noticeSpecimen(today: string): Detail {
  return {
    id: "specimen-notice",
    ref: 1,
    title: {
      en: "Parent-teacher meeting",
      ur: "والدین اور اساتذہ کی ملاقات",
    },
    body: {
      en: "Parents are requested to meet the class teachers on Saturday at 9:00 am.",
      ur: "والدین سے گزارش ہے کہ ہفتے کے روز صبح 9 بجے کلاس ٹیچرز سے ملاقات کریں۔",
    },
    category: "meeting",
    priority: "normal",
    pinned: false,
    status: "published",
    audience: {
      groups: ["parents"],
      scope: "school",
      sections: [],
      duesDays: null,
    },
    publishAt: `${today}T09:00:00+05:00`,
    expiresOn: null,
    createdAt: `${today}T09:00:00+05:00`,
    createdBy: "specimen",
    publishedBy: "specimen",
    edited: false,
  };
}

export function cardSpecimen(
  school: ReportCard["school"],
  today: string,
): ReportCard {
  const row = (subject: string, obtained: number, average: number) => ({
    subject,
    total: 100,
    passMarks: 40,
    obtained,
    absent: false,
    percent: obtained,
    grade: obtained >= 80 ? ("A" as const) : ("B" as const),
    classAverage: average,
    pass: true,
  });
  return {
    exam: {
      id: "specimen-exam",
      name: "Term 1",
      type: "term",
      term: 1,
      grades: [6],
      startDate: today,
      endDate: today,
      status: "published",
      publishedOn: today,
    },
    school,
    pupil: {
      id: "specimen-student",
      name: "Ayesha Khan",
      roll: "07",
      sectionId: "specimen-section",
      sectionLabel: "6-A",
      guardianName: "Imran Khan",
    },
    rows: [row("English", 84, 66), row("Mathematics", 78, 61)],
    total: 162,
    max: 200,
    percent: 81,
    grade: "A",
    positionSection: 3,
    positionClass: 7,
    sectionSize: 30,
    classSize: 60,
    result: "pass",
    attendance: { present: 90, late: 2, absent: 3, leave: 1, days: 96 },
    attendancePeriod: { from: today, to: today },
    remark: null,
    provisional: false,
    classTeacher: null,
  };
}
