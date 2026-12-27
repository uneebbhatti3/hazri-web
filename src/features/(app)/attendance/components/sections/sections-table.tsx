import { CalendarOff, School } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { getSectionDays, nonSchoolReasonOf, type Filters } from "./data";

import { scope } from "../../lib/params";

import { SectionsView } from "./sections-view";

/** Attendance by section for the date: loads the rows for the filters in the URL. */
export async function SectionsTable({
  date,
  filters,
  teacher,
}: {
  date: string;
  filters: Filters;
  teacher: boolean;
}) {
  const [rows, t] = await Promise.all([
    getSectionDays(date, filters, scope),
    getTranslations("Attendance.sections"),
  ]);
  const reason = nonSchoolReasonOf(date);
  if (reason) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("noSchoolTitle")}
        description={
          reason === "sunday" ? t("sunday") : t("holiday", { name: reason })
        }
        icon={CalendarOff}
      />
    );
  }
  return (
    <SectionsView
      rows={rows}
      date={date}
      filters={filters}
      teacher={teacher}
      empty={
        <CardEmpty
          title={t("title")}
          heading={t("emptyTitle")}
          description={t("emptyDescription")}
          icon={School}
        />
      }
    />
  );
}
