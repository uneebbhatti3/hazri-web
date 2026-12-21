"use client";

import { CalendarDays } from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { useDates } from "./shared";

// "2026-12-12" as a local date, so the day never shifts with the viewer's time zone.
const toDate = (iso: string) =>
  new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8)),
  );
const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** A date button that opens a calendar. The value is YYYY-MM-DD. */
export function DateField({
  id,
  label,
  value,
  onChange,
  invalid,
  disabled,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (iso: string) => void;
  invalid?: boolean;
  disabled?: (iso: string) => boolean;
}) {
  const locale = useLocale();
  const dates = useDates();
  const [open, setOpen] = useState(false);
  const fmt = (options: Intl.DateTimeFormatOptions) => (d: Date) =>
    new Intl.DateTimeFormat(locale, options).format(d);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            aria-label={`${label}: ${value ? dates.day(value) : ""}`}
            aria-invalid={invalid}
            className="justify-start"
          />
        }
      >
        <CalendarDays aria-hidden="true" />
        {value ? dates.day(value) : label}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2">
        <Calendar
          mode="single"
          selected={value ? toDate(value) : undefined}
          defaultMonth={value ? toDate(value) : undefined}
          weekStartsOn={0}
          dir={locale === "ur" ? "rtl" : "ltr"}
          disabled={disabled ? (d) => disabled(toIso(d)) : undefined}
          onSelect={(d) => {
            if (!d) return;
            setOpen(false);
            onChange(toIso(d));
          }}
          formatters={{
            formatCaption: fmt({ month: "long", year: "numeric" }),
            formatWeekdayName: fmt({ weekday: "short" }),
            formatDay: fmt({ day: "numeric" }),
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
