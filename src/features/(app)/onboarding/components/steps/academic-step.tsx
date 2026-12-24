"use client";

import { Info, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
// The School profile index re-exports a server page, so a client component imports its forms entry.
// eslint-disable-next-line no-restricted-imports
import { AcademicForm } from "@/features/(app)/school-profile/forms";
import {
  MAX_SECTIONS,
  MIN_SECTIONS,
  PRESETS,
  planClasses,
  presetOf,
  type AcademicDraft,
  type PresetId,
} from "@/lib/mock/onboarding-shared";
import type { Errors } from "@/lib/mock/school-profile-shared";
import { cn } from "@/lib/utils";

import { PreviewSkeleton } from "../skeleton/skeletons";

const ClassGrid = dynamic(
  () => import("../class-grid").then((m) => m.ClassGrid),
  { loading: () => <PreviewSkeleton /> },
);

const clamp = (n: number) => Math.min(MAX_SECTIONS, Math.max(MIN_SECTIONS, n));

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  const t = useTranslations("Onboarding.academic");
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={t("fewer", { name: label })}
        disabled={value <= MIN_SECTIONS}
        onClick={() => onChange(clamp(value - 1))}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        className="min-w-6 text-center text-lg font-semibold tabular-nums"
      >
        {value}
      </output>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={t("more", { name: label })}
        disabled={value >= MAX_SECTIONS}
        onClick={() => onChange(clamp(value + 1))}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}

/** Step 2. Presets, sections per class, the School profile's own academic form, and the live class grid. */
export function AcademicStep({
  value,
  errors,
  onChange,
}: {
  value: AcademicDraft;
  errors: Errors;
  onChange: (v: AcademicDraft) => void;
  today: string;
}) {
  const t = useTranslations("Onboarding.academic");
  const plan = planClasses(value);
  const preset = presetOf(value.academic);
  const apply = (id: PresetId) => {
    const p = PRESETS[id];
    onChange({
      ...value,
      academic: {
        ...value.academic,
        levels: [...p.levels],
        classesFrom: p.from,
        classesTo: p.to,
      },
    });
  };
  const setOverride = (name: string, n: number) => {
    const overrides = { ...value.overrides };
    if (n === value.sections) delete overrides[name];
    else overrides[name] = n;
    onChange({ ...value, overrides });
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid gap-6">
        <fieldset className="grid gap-2">
          <legend className="text-sm font-medium">{t("presets")}</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PRESETS) as PresetId[]).map((id) => (
              <Button
                key={id}
                type="button"
                variant={preset === id ? "default" : "outline"}
                aria-pressed={preset === id}
                onClick={() => apply(id)}
              >
                {t(`preset.${id}`)}
              </Button>
            ))}
            <Button
              type="button"
              variant={preset === "custom" ? "default" : "outline"}
              aria-pressed={preset === "custom"}
              onClick={() => undefined}
            >
              {t("preset.custom")}
            </Button>
          </div>
          {errors.levels ? (
            <p role="alert" className="text-danger text-sm">
              {t("levelsError")}
            </p>
          ) : null}
        </fieldset>

        <div className="grid gap-2">
          <p className="text-sm font-medium">{t("sectionsEvery")}</p>
          <Stepper
            label={t("sectionsEvery")}
            value={value.sections}
            onChange={(sections) => onChange({ ...value, sections })}
          />
          <details className="rounded-lg border p-3">
            <summary className="cursor-pointer text-sm font-medium">
              {t("perClass")}
            </summary>
            <ul className="mt-3 grid gap-2">
              {plan.map((c) => (
                <li
                  key={c.name}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-sm">{c.name}</span>
                  <Stepper
                    label={c.name}
                    value={c.sections}
                    onChange={(n) => setOverride(c.name, n)}
                  />
                </li>
              ))}
            </ul>
          </details>
        </div>

        <FieldGroup>
          <AcademicForm
            initial={value.academic}
            errors={errors}
            change={(academic) => onChange({ ...value, academic })}
          />
        </FieldGroup>

        <p
          className={cn(
            "bg-muted flex items-start gap-2 rounded-lg p-3 text-sm",
          )}
        >
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{t("later")}</span>
        </p>
      </div>
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <ClassGrid plan={plan} />
      </aside>
    </div>
  );
}
