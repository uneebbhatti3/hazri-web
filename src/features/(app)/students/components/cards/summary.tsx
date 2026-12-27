import {
  Clock,
  FileWarning,
  GraduationCap,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Card } from "@/components/ui/card";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import { getSummary } from "@/lib/mock/students";

import { studentsHref } from "../../lib/params";
import { AddStudentButton } from "../header-actions";

import { scope } from "./scope";

function Stat({
  icon: Icon,
  label,
  value,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      <Card
        size="sm"
        className="hover:ring-primary/40 h-full gap-1 px-4 transition-shadow"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-muted-foreground text-sm">{label}</p>
          <span
            aria-hidden="true"
            className="bg-primary-soft text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-muted-foreground text-xs">{detail}</p>
      </Card>
    </Link>
  );
}

/** Four headline numbers. Each is also a filter: selecting one narrows the table below. */
export async function Summary() {
  const [s, t, format] = await Promise.all([
    getSummary(scope),
    getTranslations("Students.summary"),
    getFormatter(),
  ]);
  if (s.total === 0) {
    return (
      <CardEmpty
        title={t("label")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={GraduationCap}
      >
        <AddStudentButton />
      </CardEmpty>
    );
  }
  const n = (v: number) => format.number(v);
  const money = (paisa: number) =>
    t("money", { amount: n(Math.trunc(paisa / 100)) });
  return (
    <section
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Stat
        icon={GraduationCap}
        label={t("total")}
        value={n(s.total)}
        detail={t("thisMonth", {
          admitted: n(s.admitted),
          withdrawn: n(s.withdrawn),
        })}
        href="/students#list"
      />
      {can("students.view_fees") ? (
        <Stat
          icon={Wallet}
          label={t("dues")}
          value={n(s.withDues)}
          detail={
            s.withDues
              ? t("duesDetail", { amount: money(s.duesPaisa) })
              : t("duesNone")
          }
          href={studentsHref({ fees: "dues" }) + "#list"}
        />
      ) : null}
      {can("attendance.view") ? (
        <Stat
          icon={Clock}
          label={t("lowAttendance")}
          value={n(s.lowAttendance)}
          detail={t("streakDetail", { count: n(s.streak) })}
          href={studentsHref({ attendance: "low" }) + "#list"}
        />
      ) : null}
      <Stat
        icon={FileWarning}
        label={t("incomplete")}
        value={n(s.incomplete)}
        detail={t("incompleteDetail")}
        href={studentsHref({ record: "incomplete" }) + "#list"}
      />
    </section>
  );
}
