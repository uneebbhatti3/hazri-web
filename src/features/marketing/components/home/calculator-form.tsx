"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale } from "next-intl";
import { useId, useState, type CSSProperties } from "react";

import { NumberTicker } from "@/components/ui/number-ticker";

import {
  hoursSavedPerMonth,
  minutesSavedPerClass,
  type SchoolNumbers,
} from "./time-saved";

const FIELDS = {
  classes: { min: 1, max: 60, step: 1 },
  students: { min: 10, max: 60, step: 1 },
  minutes: { min: 2, max: 20, step: 1 },
  days: { min: 15, max: 26, step: 1 },
} as const satisfies Record<
  keyof SchoolNumbers,
  { min: number; max: number; step: number }
>;

const START: SchoolNumbers = {
  classes: 15,
  students: 34,
  minutes: 10,
  days: 22,
};

export type CalculatorLabels = {
  title: string;
  fields: Record<keyof SchoolNumbers, string>;
  decrease: string;
  increase: string;
  resultLabel: string;
  hours: string;
  /** Contains {hours}. */
  resultText: string;
  /** Contains {minutes}. */
  perClass: string;
  how: string;
  howText: string;
};

function Field({
  name,
  label,
  value,
  onChange,
  labels,
}: {
  name: keyof SchoolNumbers;
  label: string;
  value: number;
  onChange: (value: number) => void;
  labels: CalculatorLabels;
}) {
  const id = useId();
  const { min, max, step } = FIELDS[name];
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <div className="bg-muted flex items-center rounded-full border p-0.5">
          <button
            type="button"
            onClick={() => onChange(clamp(value - step))}
            aria-label={`${labels.decrease}: ${label}`}
            className="hover:bg-background flex size-10 items-center justify-center rounded-full"
          >
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <output
            htmlFor={id}
            className="w-9 text-center font-semibold tabular-nums"
          >
            {value}
          </output>
          <button
            type="button"
            onClick={() => onChange(clamp(value + step))}
            aria-label={`${labels.increase}: ${label}`}
            className="hover:bg-background flex size-10 items-center justify-center rounded-full"
          >
            <Plus aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ "--fill": `${percent}%` } as CSSProperties}
        className="range-blue h-6 w-full cursor-pointer"
      />
    </div>
  );
}

/** The interactive two-panel calculator (Fondo). */
export function CalculatorForm({ labels }: { labels: CalculatorLabels }) {
  const locale = useLocale();
  const [numbers, setNumbers] = useState<SchoolNumbers>(START);
  const hours = hoursSavedPerMonth(numbers);
  const perClass = Math.round(minutesSavedPerClass(numbers));
  const rounded = Math.round(hours);

  return (
    <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
      <fieldset className="bg-background flex flex-col gap-6 rounded-xl border p-6">
        <legend className="sr-only">{labels.title}</legend>
        {(Object.keys(FIELDS) as (keyof SchoolNumbers)[]).map((name) => (
          <Field
            key={name}
            name={name}
            label={labels.fields[name]}
            value={numbers[name]}
            labels={labels}
            onChange={(value) => setNumbers({ ...numbers, [name]: value })}
          />
        ))}
      </fieldset>

      <div className="bg-background flex flex-col items-center justify-center gap-5 rounded-xl border p-6 text-center">
        <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          {labels.resultLabel}
        </p>
        <p className="bg-primary text-primary-foreground shadow-glow flex w-full items-baseline justify-center gap-3 rounded-2xl bg-[radial-gradient(120%_90%_at_80%_0%,rgb(255_255_255/0.2),transparent_60%)] px-6 py-8">
          <NumberTicker
            value={rounded}
            startValue={rounded}
            locale={locale}
            aria-hidden="true"
            className="text-6xl font-semibold tracking-tight"
          />
          <span aria-hidden="true" className="text-xl font-medium">
            {labels.hours}
          </span>
        </p>
        <p aria-live="polite" className="font-medium">
          {labels.resultText.replace("{hours}", String(rounded))}
        </p>
        <p className="text-muted-foreground text-sm">
          {labels.perClass.replace("{minutes}", String(perClass))}
        </p>
        <details className="group w-full text-start">
          <summary className="text-primary flex min-h-11 cursor-pointer list-none items-center justify-center gap-1 text-sm font-semibold">
            {labels.how}
            <Plus
              aria-hidden="true"
              className="size-4 transition-transform group-open:rotate-45"
            />
          </summary>
          <p className="text-muted-foreground bg-muted rounded-lg p-4 text-sm">
            {labels.howText}
          </p>
        </details>
      </div>
    </div>
  );
}
