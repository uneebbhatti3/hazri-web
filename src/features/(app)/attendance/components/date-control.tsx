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
import { HOLIDAYS, nonSchoolReason } from "@/lib/mock/calendar";
import { Link, useRouter } from "@/i18n/navigation";

import { attendanceHref, stepSchoolDay } from "../lib/params";

// "2026-12-12" as a local date, so the day never shifts with the viewer's time zone.
const toDate = (iso: string) =>
  new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8)),
  );
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Previous and next school day, and a date picker. Future dates and non-school days are disabled with the reason. */
export function DateControl({ date, today }: { date: string; today: string }) {
  const t = useTranslations("Attendance.date");
  const format = useFormatter();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const href = (d: string) =>
    attendanceHref({
      ...Object.fromEntries(params.entries()),
      date: d === today ? null : d,
    });
  const prev = stepSchoolDay(date, -1);
  const next = stepSchoolDay(date, 1);
  const fmt = (options: Intl.DateTimeFormatOptions) => (d: Date) =>
    new Intl.DateTimeFormat(locale, options).format(d);
  const reason = nonSchoolReason(date);

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button
        variant="outline"
        size="icon"
        aria-label={t("previous")}
        render={<Link href={href(prev)} scroll={false} />}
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
              router.push(href(toIso(d)), { scroll: false });
            }}
            formatters={{
              formatCaption: fmt({ month: "long", year: "numeric" }),
              formatWeekdayName: fmt({ weekday: "short" }),
              formatDay: fmt({ day: "numeric" }),
            }}
          />
          <p className="text-muted-foreground max-w-64 px-2 pb-1 text-xs">
            {t("disabled", {
              vacations: HOLIDAYS.filter((h) => h.name.includes("vacation"))
                .map((h) => h.name)
                .join(", "),
            })}
          </p>
        </PopoverContent>
      </Popover>
      <Button
        variant="outline"
        size="icon"
        aria-label={t("next")}
        disabled={next > today}
        render={
          next > today ? undefined : <Link href={href(next)} scroll={false} />
        }
      >
        <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      {reason ? (
        <span className="text-muted-foreground text-sm">
          {reason === "sunday" ? t("sunday") : reason}
        </span>
      ) : null}
    </div>
  );
}
