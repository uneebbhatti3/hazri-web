import { SearchX } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getRegister } from "@/lib/mock/staff";
import type { DayStatus, Filters } from "@/lib/mock/staff-shared";
import { cn } from "@/lib/utils";

import { profileHref } from "../../lib/params";

const TONE: Record<DayStatus, string> = {
  present: "text-success",
  late: "text-warning",
  absent: "text-danger font-semibold",
  leave: "text-gold",
  notMarked: "text-muted-foreground",
};
const CODE: Record<DayStatus, string> = {
  present: "P",
  late: "Lt",
  absent: "A",
  leave: "L",
  notMarked: "–",
};

/** The month register: one row a person, one column a school day. Letters as well as colour. */
export async function RegisterGrid({
  month,
  status,
}: {
  month: string;
  status: Filters["today"];
}) {
  const [r, t, format] = await Promise.all([
    getRegister(month, status),
    getTranslations("Staff.attendance"),
    getFormatter(),
  ]);
  if (r.rows.length === 0) {
    return (
      <CardEmpty
        title={t("registerTitle")}
        heading={t("noResultsTitle")}
        description={t("noResultsDescription")}
        icon={SearchX}
      />
    );
  }
  const name = (s: string) => t(`legend.${s}` as never);
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {t("registerFor", {
            month: format.dateTime(new Date(`${month}-01T12:00:00Z`), {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }),
          })}
        </CardTitle>
        <p className="text-muted-foreground flex flex-wrap gap-x-4 text-xs">
          {(["present", "late", "absent", "leave"] as const).map((s) => (
            <span key={s}>
              <span className={cn("font-medium", TONE[s])}>{CODE[s]}</span>{" "}
              {name(s)}
            </span>
          ))}
        </p>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className="bg-card sticky start-0 p-2 text-start">
                {t("person")}
              </th>
              {r.days.map((d) => (
                <th
                  key={d.date}
                  scope="col"
                  className="text-muted-foreground p-1 text-center text-xs font-normal tabular-nums"
                >
                  {format.number(d.day)}
                </th>
              ))}
              <th scope="col" className="p-2 text-center text-xs">
                {t("absentShort")}
              </th>
              <th scope="col" className="p-2 text-center text-xs">
                {t("lateShort")}
              </th>
              <th scope="col" className="p-2 text-center text-xs">
                {t("leaveShort")}
              </th>
            </tr>
          </thead>
          <tbody>
            {r.rows.map((row) => (
              <tr key={row.id} className="border-t">
                <th
                  scope="row"
                  className="bg-card sticky start-0 p-2 text-start font-medium whitespace-nowrap"
                >
                  <Link href={profileHref(row.id)} className="hover:underline">
                    {row.name}
                  </Link>
                </th>
                {row.cells.map((c, i) => (
                  <td
                    key={r.days[i]!.date}
                    className={cn(
                      "p-1 text-center text-xs",
                      c ? TONE[c] : "text-muted-foreground",
                    )}
                    aria-label={
                      c
                        ? `${format.number(r.days[i]!.day)}: ${name(c)}`
                        : undefined
                    }
                  >
                    {c ? CODE[c] : "·"}
                  </td>
                ))}
                <td className="p-2 text-center tabular-nums">{row.absent}</td>
                <td className="p-2 text-center tabular-nums">{row.late}</td>
                <td className="p-2 text-center tabular-nums">{row.leave}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
