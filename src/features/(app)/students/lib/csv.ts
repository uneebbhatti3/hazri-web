import type { StudentRow } from "@/lib/mock/students-shared";

const cell = (v: string | number) => {
  const text = String(v);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Plain CSV of the list columns. Never B-form, CNIC or medical notes. */
export function downloadStudentsCsv(
  name: string,
  rows: StudentRow[],
  show: { contact: boolean; fees: boolean },
) {
  const header = [
    "Admission number",
    "Name",
    "Class and section",
    "Roll number",
    "Guardian",
    ...(show.contact ? ["Guardian phone"] : []),
    "Attendance 30 days %",
    ...(show.fees ? ["Dues (Rs)", "Days overdue"] : []),
    "Status",
  ];
  const lines = rows.map((r) => [
    r.admissionNo,
    r.name,
    r.sectionLabel,
    r.roll,
    r.guardianName,
    ...(show.contact ? [r.guardianPhone] : []),
    r.attendance === null ? "" : Math.round(r.attendance * 100),
    ...(show.fees ? [Math.trunc(r.duesPaisa / 100), r.overdueDays] : []),
    r.status,
  ]);
  const csv = [header, ...lines].map((l) => l.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
