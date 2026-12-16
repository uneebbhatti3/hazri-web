import { Banknote, Landmark, Smartphone, Receipt } from "lucide-react";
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

import { getRecentPayments } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { TODAY } from "@/lib/mock/school";
import { getMoney } from "../../lib/money";
import { ViewAll } from "../view-all";

const METHOD_ICON = { cash: Banknote, bank: Landmark, wallet: Smartphone };

/** The latest fee receipts: number, student, amount, method and time. */
export async function RecentPayments() {
  const forced = await simulate("payments");
  const [rows, t, format, money] = await Promise.all([
    getRecentPayments(6),
    getTranslations("Dashboard.payments"),
    getFormatter(),
    getMoney(),
  ]);
  const when = (paidAt: string) =>
    format.dateTime(new Date(paidAt), {
      ...(paidAt.startsWith(TODAY) ? {} : { day: "numeric", month: "short" }),
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    });

  if (forced || rows.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={Receipt}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
        <CardAction>
          <ViewAll href="/fees/receipts" permission="fees.view" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("receipt")}</TableHead>
              <TableHead>{t("student")}</TableHead>
              <TableHead className="hidden sm:table-cell">
                {t("method")}
              </TableHead>
              <TableHead className="text-end">{t("amount")}</TableHead>
              <TableHead className="hidden text-end md:table-cell">
                {t("time")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => {
              const Icon = METHOD_ICON[p.method];
              return (
                <TableRow key={p.receipt}>
                  <TableCell className="font-mono text-xs" dir="ltr">
                    {p.receipt}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{p.student}</div>
                    <div className="text-muted-foreground text-xs">
                      {p.className}
                      <span className="sm:hidden">
                        {" "}
                        · {t(`methods.${p.method}`)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon
                        aria-hidden="true"
                        className="text-muted-foreground size-3.5"
                      />
                      {t(`methods.${p.method}`)}
                    </span>
                  </TableCell>
                  <TableCell className="text-end font-medium tabular-nums">
                    {money(p.paisa)}
                    <div className="text-muted-foreground text-xs font-normal md:hidden">
                      {when(p.paidAt)}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden text-end tabular-nums md:table-cell">
                    <time dateTime={p.paidAt}>{when(p.paidAt)}</time>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
