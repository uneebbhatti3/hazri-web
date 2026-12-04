import {
  Banknote,
  Bell,
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  Search,
  Settings,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

import { DASHBOARD, NOTICE_IDS } from "../../fixtures/product";

import { Avatar } from "./avatar";
import { useMoney } from "./use-money";

const NAV = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "students", icon: Users },
  { key: "attendance", icon: ClipboardCheck },
  { key: "fees", icon: Wallet },
  { key: "exams", icon: BookOpenCheck },
  { key: "notices", icon: Megaphone },
  { key: "timetable", icon: CalendarClock },
  { key: "settings", icon: Settings },
] as const;

// Bars are drawn from 80% so the differences between classes are visible.
const FLOOR = 80;

/**
 * The principal's morning dashboard. Drawn at a fixed design width; inside a
 * narrow device it is cropped at the end edge.
 */
export function PrincipalDashboard({ className }: { className?: string }) {
  const t = useTranslations("Product");
  const format = useFormatter();
  const money = useMoney();
  const lakh = (rupees: number) =>
    t("lakh", {
      amount: format.number(rupees / 100_000, { maximumFractionDigits: 1 }),
    });

  const stats = [
    {
      key: "attendance",
      icon: UserCheck,
      value: t("percent", { value: format.number(DASHBOARD.attendancePct) }),
      note: t("dashboard.attendanceNote"),
      up: true,
    },
    {
      key: "collected",
      icon: Banknote,
      value: lakh(DASHBOARD.collectedRupees),
      note: t("dashboard.collectedNote"),
      up: true,
    },
    {
      key: "pending",
      icon: Wallet,
      value: lakh(DASHBOARD.pendingRupees),
      note: t("dashboard.pendingNote"),
      up: false,
    },
    {
      key: "staff",
      icon: Users,
      value: t("dashboard.staffValue", DASHBOARD.staff),
      note: t("dashboard.staffNote"),
      up: false,
    },
  ] as const;

  return (
    <div
      role="group"
      aria-label={t("dashboard.label")}
      className={cn(
        "bg-muted flex w-full min-w-[56rem] text-start text-[0.8125rem]",
        className,
      )}
    >
      <aside className="bg-background flex w-48 shrink-0 flex-col gap-1 border-e p-4 max-md:hidden">
        <Logo className="mb-5 px-2 text-xl" />
        {NAV.map(({ key, icon: Icon }, index) => (
          <span
            key={key}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-medium",
              index === 0
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
            {t(`dashboard.nav.${key}`)}
          </span>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="me-auto">
            <p className="text-lg font-semibold tracking-tight">
              {t("dashboard.greeting")}
            </p>
            <p className="text-muted-foreground">
              {t("school")} · {t("dashboard.date")}
            </p>
          </div>
          <span className="bg-background text-muted-foreground flex h-9 w-48 items-center gap-2 rounded-full border px-3">
            <Search aria-hidden="true" className="size-4" />
            {t("dashboard.search")}
          </span>
          <span className="bg-background flex size-9 items-center justify-center rounded-full border">
            <Bell aria-hidden="true" className="size-4" />
          </span>
          <span className="flex items-center gap-2">
            <Avatar name={t("people.ayesha")} />
            <span className="leading-tight">
              <span className="block font-semibold">{t("people.ayesha")}</span>
              <span className="text-muted-foreground block text-xs">
                {t("dashboard.role")}
              </span>
            </span>
          </span>
        </div>

        <dl className="grid grid-cols-4 gap-3">
          {stats.map(({ key, icon: Icon, value, note, up }, index) => (
            <div
              key={key}
              className={cn(
                "flex flex-col gap-2 rounded-xl border p-3.5",
                index === 0
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "bg-background",
              )}
            >
              <dt
                className={cn(
                  "flex items-center justify-between gap-2",
                  index === 0 ? "text-white/85" : "text-muted-foreground",
                )}
              >
                {t(`dashboard.stats.${key}`)}
                <Icon aria-hidden="true" className="size-4 shrink-0" />
              </dt>
              <dd className="text-xl font-semibold tracking-tight tabular-nums">
                <bdi>{value}</bdi>
              </dd>
              <dd
                className={cn(
                  "flex items-center gap-1 text-xs",
                  index === 0
                    ? "text-white/85"
                    : up
                      ? "text-success"
                      : "text-muted-foreground",
                )}
              >
                {up ? (
                  <TrendingUp aria-hidden="true" className="size-3.5" />
                ) : null}
                {note}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-[1.55fr_1fr] gap-3">
          <figure className="bg-background flex flex-col rounded-xl border p-4">
            <figcaption className="mb-3 flex items-center justify-between">
              <span className="font-semibold">{t("dashboard.chartTitle")}</span>
              <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs">
                {t("dashboard.chartRange")}
              </span>
            </figcaption>
            <ul className="flex h-40 items-end gap-3 border-b border-dashed pb-px">
              {DASHBOARD.classes.map((row) => {
                const selected = row.name === DASHBOARD.selectedClass;
                return (
                  <li
                    key={row.name}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    {selected ? (
                      <span className="bg-foreground text-background absolute -top-1 rounded-md px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums">
                        {t("percent", { value: row.pct })}
                      </span>
                    ) : null}
                    <span className="sr-only">
                      {t("className", { name: row.name })}:{" "}
                      {t("percent", { value: row.pct })}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        height: `${((row.pct - FLOOR) / (100 - FLOOR)) * 78 + 12}%`,
                      }}
                      className={cn(
                        "w-full max-w-7 rounded-full",
                        selected
                          ? "bg-primary shadow-glow"
                          : "bg-[repeating-linear-gradient(135deg,var(--sky-3)_0_4px,var(--sky-2)_4px_8px)]",
                      )}
                    />
                  </li>
                );
              })}
            </ul>
            <div aria-hidden="true" className="mt-2 flex gap-3">
              {DASHBOARD.classes.map((row) => (
                <span
                  key={row.name}
                  className="text-muted-foreground flex-1 text-center text-xs"
                >
                  <bdi dir="ltr">{row.name}</bdi>
                </span>
              ))}
            </div>
          </figure>

          <div className="flex flex-col gap-3">
            <section
              aria-label={t("dashboard.paymentsTitle")}
              className="bg-background rounded-xl border p-4"
            >
              <p className="mb-2 flex items-center justify-between font-semibold">
                {t("dashboard.paymentsTitle")}
                <span className="text-primary text-xs font-medium">
                  {t("dashboard.viewAll")}
                </span>
              </p>
              <ul className="flex flex-col gap-2">
                {DASHBOARD.payments.slice(0, 3).map((payment, index) => (
                  <li key={payment.id} className="flex items-center gap-2.5">
                    <Avatar
                      name={t(`people.${payment.id}`)}
                      tone={index}
                      className="size-7"
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block truncate font-medium">
                        {t(`people.${payment.id}`)}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        <bdi>{t("className", { name: payment.className })}</bdi>{" "}
                        · {t(`payments.${payment.method}`)}
                      </span>
                    </span>
                    <span className="text-success font-semibold tabular-nums">
                      <bdi dir="ltr">+{money(payment.rupees)}</bdi>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section
              aria-label={t("dashboard.noticesTitle")}
              className="bg-background rounded-xl border p-4"
            >
              <p className="mb-2 font-semibold">
                {t("dashboard.noticesTitle")}
              </p>
              <ul className="flex flex-col gap-2">
                {NOTICE_IDS.slice(0, 2).map((id) => (
                  <li key={id} className="flex items-start gap-2">
                    <Megaphone
                      aria-hidden="true"
                      className="text-primary mt-0.5 size-3.5 shrink-0"
                    />
                    <span className="leading-snug">
                      {t(`notices.${id}.title`)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
