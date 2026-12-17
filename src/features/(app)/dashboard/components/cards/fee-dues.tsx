import { Phone, CircleCheck } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CardEmpty } from "@/components/(app)/card-empty";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { getDues } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { OVERDUE_ATTENTION_DAYS } from "@/lib/mock/school";
import { getMoney } from "../../lib/money";
import { ViewAll } from "../view-all";

import { SendReminderButton } from "./send-reminder-button";

const SHOWN = 6;

/** All students with dues this year: totals, age buckets and the largest balances. */
export async function FeeDues() {
  const forced = await simulate("feeDues");
  const [{ rows, aging }, t, format, money] = await Promise.all([
    getDues(),
    getTranslations("Dashboard.dues"),
    getFormatter(),
    getMoney(),
  ]);
  const total = rows.reduce((n, d) => n + d.paisa, 0);
  const canRemind = can("fees.remind");

  if (forced || rows.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={CircleCheck}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>
          {t("description", {
            count: format.number(rows.length),
            amount: money(total),
          })}
        </CardDescription>
        <CardAction>
          <ViewAll href="/fees/ledger" permission="fees.view" />
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <section aria-label={t("aging.title")}>
          <h3 className="text-muted-foreground mb-2 text-xs font-medium">
            {t("aging.title")}
          </h3>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
            {aging.map((b, i) => (
              <li
                key={b.id}
                className={cn(
                  "rounded-lg border p-2",
                  i > 0 && b.count > 0 && "border-danger/30 bg-danger/5",
                )}
              >
                <p className="text-muted-foreground text-xs">
                  {t(`aging.${b.id}`)}
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {money(b.paisa)}
                </p>
                <p className="text-muted-foreground text-xs">
                  {t("aging.students", { count: b.count })}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <Table>
          <caption className="text-muted-foreground caption-bottom pt-2 text-start text-xs">
            {t("showing", {
              count: Math.min(SHOWN, rows.length),
              total: format.number(rows.length),
            })}
          </caption>
          <TableHeader>
            <TableRow>
              <TableHead>{t("student")}</TableHead>
              <TableHead className="text-end">{t("due")}</TableHead>
              {canRemind && (
                <TableHead className="sr-only">{t("action")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, SHOWN).map((d) => (
              <TableRow key={d.id}>
                <TableCell className="align-top whitespace-normal">
                  <div className="font-medium">
                    <Link
                      href={`/students/${d.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {d.name}
                    </Link>
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {t("classRoll", { className: d.className, roll: d.roll })}
                  </div>
                  {d.guardianPhone ? (
                    <a
                      href={`tel:${d.guardianPhone.replace(/-/g, "")}`}
                      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs tabular-nums underline-offset-2 hover:underline"
                      dir="ltr"
                    >
                      <Phone aria-hidden="true" className="size-3" />
                      {d.guardianPhone}
                    </a>
                  ) : null}
                </TableCell>
                <TableCell className="text-end align-top">
                  <div className="font-medium tabular-nums">
                    {money(d.paisa)}
                  </div>
                  <div
                    className={cn(
                      "text-xs",
                      d.overdueDays > OVERDUE_ATTENTION_DAYS
                        ? "text-danger"
                        : "text-muted-foreground",
                    )}
                  >
                    {t("overdue", { days: d.overdueDays })}
                  </div>
                </TableCell>
                {canRemind && (
                  <TableCell className="text-end align-top">
                    <SendReminderButton studentName={d.name} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
