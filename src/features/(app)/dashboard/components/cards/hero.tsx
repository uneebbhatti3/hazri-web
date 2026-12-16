import { CalendarDays, MapPin } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { currentRole } from "@/config/permissions";

import {
  getFeeCollection,
  getKpis,
  getSchoolProfile,
  getSnapshot,
  getStaffToday,
} from "../../data/queries";
import { simulate } from "../../data/simulate";
import { getMoney } from "../../lib/money";

import { QuickActions } from "./quick-actions";
import { Ring } from "./ring";

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg bg-white/10 p-4">
      <h2 className="mb-3 text-xs font-medium tracking-wider text-white/70 uppercase">
        {title}
      </h2>
      <div className="flex items-center gap-4">{children}</div>
    </div>
  );
}

/** Greeting, today's three headline figures and the everyday shortcuts. */
export async function Hero() {
  await simulate("hero");
  const [school, { today, snapshotAt }, k, staff, fees, t, format, money] =
    await Promise.all([
      getSchoolProfile(),
      getSnapshot(),
      getKpis(),
      getStaffToday(),
      getFeeCollection(),
      getTranslations("Dashboard"),
      getFormatter(),
      getMoney(),
    ]);
  // snapshotAt is already in school time (+05:00).
  const hour = Number(snapshotAt.slice(11, 13));
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const month = fees.years
    .find((y) => y.id === fees.current)
    ?.months.find((m) => m.monthToDate);
  const billed = month?.billedPaisa ?? 0;
  const percent = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });

  return (
    <section className="bg-primary text-primary-foreground grid gap-5 rounded-xl p-5">
      <div className="grid gap-1">
        <p className="text-sm text-white/70">{t(`hero.${greeting}`)}</p>
        <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-semibold">
          {school.name}
          <Badge className="rounded-md" variant="secondary">
            {t(`roles.${currentRole}`)}
          </Badge>
        </h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5" />
            {school.city}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            <time dateTime={today}>
              {format.dateTime(new Date(`${today}T12:00:00Z`), {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
          </span>
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Panel title={t("hero.students")}>
          <p className="text-4xl font-semibold tabular-nums">
            {format.number(k.students.enrolled)}
          </p>
          <p className="grid gap-1 text-sm text-white/70">
            <span>
              {t("hero.admitted", { count: format.number(k.students.joined) })}
            </span>
            <span>
              {t("hero.withdrawn", {
                count: format.number(k.students.withdrawn),
              })}
            </span>
          </p>
        </Panel>
        <Panel title={t("hero.attendance")}>
          <Ring value={k.attendance.rate} label={percent(k.attendance.rate)} />
          <p className="grid gap-1 text-sm text-white/70">
            <span>
              {t("hero.studentsPresent", {
                present: format.number(k.attendance.present),
                total: format.number(k.attendance.strength),
              })}
            </span>
            <span>
              {t("hero.staffPresent", {
                present: format.number(staff.present),
                total: format.number(staff.total),
              })}
            </span>
          </p>
        </Panel>
        <Panel title={t("hero.fees")}>
          <Ring
            value={billed ? k.collected.paisa / billed : 0}
            label={percent(billed ? k.collected.paisa / billed : 0)}
          />
          <p className="grid gap-1 text-sm text-white/70">
            <span>
              {t("hero.collected", { amount: money(k.collected.paisa) })}
            </span>
            <span>{t("hero.billed", { amount: money(billed) })}</span>
          </p>
        </Panel>
      </div>

      <QuickActions />
    </section>
  );
}
