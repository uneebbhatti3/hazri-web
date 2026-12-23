"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useRouter } from "@/i18n/navigation";
import { nonSchoolReason, YEAR_START } from "@/lib/mock/calendar";
import { ATTENDANCE_SUBS, DAY_FILTERS } from "@/lib/mock/staff-shared";

import { staffHref, stepSchoolDay } from "../../lib/params";

// "2026-12-12" as a local date, so the day never shifts with the viewer's time zone.
const toDate = (iso: string) =>
  new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8)),
  );
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shiftMonth = (month: string, by: number) => {
  const d = new Date(
    Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + by, 1),
  );
  return d.toISOString().slice(0, 7);
};

/** The day or month, the day-or-register switch and the status filter. */
export function Controls({
  sub,
  date,
  today,
  month,
  status,
}: {
  sub: "day" | "register";
  date: string;
  today: string;
  month: string;
  status: string;
}) {
  const t = useTranslations("Staff.attendance");
  const ts = useTranslations("Staff.toolbar");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const base = Object.fromEntries(params.entries());
  const hrefDay = (d: string) =>
    staffHref({ ...base, view: "attendance", date: d === today ? null : d });
  const hrefMonth = (m: string) =>
    staffHref({ ...base, view: "attendance", month: m });
  const prev = stepSchoolDay(date, -1);
  const next = stepSchoolDay(date, 1);
  const reason = nonSchoolReason(date);
  const fmt = (options: Intl.DateTimeFormatOptions) => (d: Date) =>
    new Intl.DateTimeFormat(locale, options).format(d);
  const firstMonth = YEAR_START.slice(0, 7);
  const lastMonth = today.slice(0, 7);
  const items = DAY_FILTERS.map((v) => ({
    value: v,
    label: ts(`todayOptions.${v}`),
  }));

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Tabs
        value={sub}
        onValueChange={(v) =>
          router.replace(
            staffHref({ ...base, view: "attendance", sub: String(v) }),
            { scroll: false },
          )
        }
      >
        <TabsList>
          {ATTENDANCE_SUBS.map((v) => (
            <TabsTrigger key={v} value={v}>
              {t(`subs.${v}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {sub === "day" ? (
        <>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("previousDay")}
            nativeButton={false}
            render={<Link href={hrefDay(prev)} scroll={false} />}
          >
            <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<Button variant="outline" />}>
              <CalendarDays aria-hidden="true" />
              {format.dateTime(toDate(date), {
                weekday: "short",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </PopoverTrigger>
            <PopoverContent className="w-auto gap-2 p-2">
              <Calendar
                mode="single"
                selected={toDate(date)}
                defaultMonth={toDate(date)}
                weekStartsOn={0}
                dir={locale === "ur" ? "rtl" : "ltr"}
                disabled={(d) =>
                  toIso(d) > today || nonSchoolReason(toIso(d)) !== null
                }
                onSelect={(d) => {
                  if (!d) return;
                  setOpen(false);
                  router.push(hrefDay(toIso(d)), { scroll: false });
                }}
                formatters={{
                  formatCaption: fmt({ month: "long", year: "numeric" }),
                  formatWeekdayName: fmt({ weekday: "short" }),
                  formatDay: fmt({ day: "numeric" }),
                }}
              />
            </PopoverContent>
          </Popover>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("nextDay")}
            disabled={next > today}
            render={
              next > today ? undefined : (
                <Link href={hrefDay(next)} scroll={false} />
              )
            }
          >
            <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          {reason ? (
            <span className="text-muted-foreground text-sm">
              {reason === "sunday" ? t("sunday") : reason}
            </span>
          ) : null}
        </>
      ) : (
        <>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("previousMonth")}
            disabled={month <= firstMonth}
            nativeButton={false}
            render={
              month <= firstMonth ? undefined : (
                <Link href={hrefMonth(shiftMonth(month, -1))} scroll={false} />
              )
            }
          >
            <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          <span className="min-w-32 text-center text-sm font-medium">
            {format.dateTime(toDate(`${month}-01`), {
              month: "long",
              year: "numeric",
            })}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("nextMonth")}
            disabled={month >= lastMonth}
            render={
              month >= lastMonth ? undefined : (
                <Link href={hrefMonth(shiftMonth(month, 1))} scroll={false} />
              )
            }
          >
            <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
          </Button>
        </>
      )}
      <Select
        items={items}
        value={status}
        onValueChange={(v) =>
          v !== null &&
          router.replace(
            staffHref({ ...base, view: "attendance", status: v }),
            { scroll: false },
          )
        }
      >
        <SelectTrigger aria-label={t("statusFilter")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
