import { MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getAtRisk, type Filters } from "@/lib/mock/attendance";

import { scope, telHref, whatsappNumber } from "../../lib/params";
import { BlankState } from "../blank-state";

import { MessageButton } from "./message-button";

/** The students most at risk: a streak of 3 school days absent or below the low line for the range. */
export async function AtRisk({
  date,
  range,
}: {
  date: string;
  range: Filters["range"];
}) {
  const [{ rows, total }, t, format] = await Promise.all([
    getAtRisk(date, range, scope),
    getTranslations("Attendance.atRisk"),
    getFormatter(),
  ]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description", { count: total })}</CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/students?attendance=streak" />}
          >
            {t("viewAll")}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <BlankState
            icon={ShieldCheck}
            heading={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        ) : (
          <ul className="divide-border grid divide-y">
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center gap-3 py-3 text-sm"
              >
                <div className="grid min-w-0 flex-1">
                  <Link
                    href={`/students/${r.id}`}
                    className="truncate font-medium underline-offset-4 hover:underline"
                  >
                    {r.name}
                  </Link>
                  <span className="text-muted-foreground text-xs">
                    {r.sectionLabel} ·{" "}
                    {t("absentDays", { count: r.absentDays })}
                    {r.streak >= 3
                      ? ` · ${t("streak", { count: r.streak })}`
                      : ""}
                    {r.percent !== null
                      ? ` · ${format.number(r.percent, { style: "percent", maximumFractionDigits: 0 })}`
                      : ""}
                  </span>
                </div>
                <span className="flex gap-1 print:hidden">
                  {r.guardianPhone ? (
                    <>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        render={
                          <a
                            href={telHref(r.guardianPhone)}
                            aria-label={t("call", { name: r.guardianName })}
                          />
                        }
                      >
                        <Phone aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        render={
                          <a
                            href={`https://wa.me/${whatsappNumber(r.guardianPhone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("whatsapp", { name: r.guardianName })}
                          />
                        }
                      >
                        <MessageCircle aria-hidden="true" />
                      </Button>
                    </>
                  ) : null}
                  <MessageButton row={r} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
