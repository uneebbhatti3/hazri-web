import { TriangleAlert } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAbsentees } from "@/lib/mock/staff";
import { FREQUENT_ABSENCES, FREQUENT_LATES } from "@/lib/mock/staff-shared";

import { Person } from "../person";

/** Who is often absent or late over the last school days. */
export async function Absentees() {
  const [rows, t, format] = await Promise.all([
    getAbsentees(),
    getTranslations("Staff.attendance"),
    getFormatter(),
  ]);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TriangleAlert aria-hidden="true" className="text-warning size-4" />
          {t("frequentTitle")}
        </CardTitle>
        <CardDescription>
          {t("frequentDescription", {
            absences: FREQUENT_ABSENCES,
            lates: FREQUENT_LATES,
            days: rows[0]?.window ?? 60,
          })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("frequentNone")}</p>
        ) : (
          <ul className="grid gap-3">
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3"
              >
                <Person id={r.id} name={r.name} detail={r.designation} />
                <span className="text-muted-foreground text-end text-xs tabular-nums">
                  {t("frequentCounts", {
                    absent: format.number(r.absences),
                    late: format.number(r.lates),
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
