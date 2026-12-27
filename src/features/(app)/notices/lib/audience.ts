import type { Audience, Group } from "@/lib/mock/notices-shared";

type T = (key: string, values?: Record<string, string | number>) => string;

const gradeOf = (id: string) => Number(id.split("-")[1]);
const labelOf = (id: string) => id.replace(/^c-/, "");

/** "Classes 1 to 5", "Class 7-A, 8-B": a contiguous run of whole classes reads as a range. */
export function describeSections(ids: string[], t: T): string {
  const grades = [...new Set(ids.map(gradeOf))].sort((a, b) => a - b);
  const whole = grades.filter(
    (g) => ids.includes(`c-${g}-A`) && ids.includes(`c-${g}-B`),
  );
  const only = ids.filter((id) => !whole.includes(gradeOf(id)));
  const parts: string[] = [];
  for (let i = 0; i < whole.length;) {
    let j = i;
    while (whole[j + 1] === whole[j]! + 1) j++;
    parts.push(
      j > i
        ? t("audience.classesRange", { from: whole[i]!, to: whole[j]! })
        : t("audience.class", { label: whole[i]! }),
    );
    i = j + 1;
  }
  if (only.length)
    parts.push(
      t("audience.sections", { labels: only.map(labelOf).join(", ") }),
    );
  return parts.join(", ");
}

/** "Parents · Classes 1 to 5": always readable text. */
export function audienceText(a: Audience, t: T): string {
  const names =
    a.groups.length === 4
      ? t("audience.everyone")
      : a.groups.map((g: Group) => t(`audience.groups.${g}`)).join(", ");
  const parts = [names];
  const scoped = a.groups.some((g) => g === "parents" || g === "students");
  if (scoped && a.scope === "sections" && a.sections.length)
    parts.push(describeSections(a.sections, t));
  if (a.duesDays !== null) parts.push(t("audience.dues", { days: a.duesDays }));
  return parts.join(" · ");
}
