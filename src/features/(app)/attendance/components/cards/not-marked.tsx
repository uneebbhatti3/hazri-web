import { CircleCheck, Phone, MessageCircle } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getNotMarked } from "@/lib/mock/attendance";

import { scope, telHref, whatsappNumber } from "../../lib/params";
import { BlankState } from "../blank-state";
import { MarkButton } from "../header-actions";

/** Sections not marked for the date, with the class teacher's contact. Nothing is sent from here. */
export async function NotMarked({ date }: { date: string }) {
  const [rows, t, format] = await Promise.all([
    getNotMarked(date, scope),
    getTranslations("Attendance.notMarked"),
    getFormatter(),
  ]);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <BlankState
            icon={CircleCheck}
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
                  <span className="font-medium">{r.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {r.teacherName ?? t("noTeacher")}
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className={
                    r.overdue ? "text-danger rounded-md" : "rounded-md"
                  }
                >
                  {r.overdue
                    ? t("overdue", { time: format.number(r.minutesLate) })
                    : t("notYet")}
                </Badge>
                {r.teacherPhone ? (
                  <span className="flex gap-1 print:hidden">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      render={
                        <a
                          href={telHref(r.teacherPhone)}
                          aria-label={t("call", { name: r.teacherName ?? "" })}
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
                          href={`https://wa.me/${whatsappNumber(r.teacherPhone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("whatsapp", {
                            name: r.teacherName ?? "",
                          })}
                        />
                      }
                    >
                      <MessageCircle aria-hidden="true" />
                    </Button>
                  </span>
                ) : null}
                <MarkButton sectionId={r.id} date={date} label={t("markNow")} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
