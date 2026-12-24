"use client";

import { useTranslations } from "next-intl";

import {
  countsOf,
  sectionName,
  type PlannedClass,
} from "@/lib/mock/onboarding-shared";

/** The classes and sections the school will start with, and the count the Classes page will show. */
export function ClassGrid({ plan }: { plan: PlannedClass[] }) {
  const t = useTranslations("Onboarding.academic");
  const { classes, sections } = countsOf(plan);
  return (
    <section
      aria-labelledby="class-grid"
      className="grid gap-3 rounded-xl border p-4"
    >
      <h2 id="class-grid" className="text-sm font-medium">
        {t("previewHeading")}
      </h2>
      <p role="status" aria-live="polite" className="text-lg font-semibold">
        {t("counts", { classes, sections })}
      </p>
      {plan.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t("noClasses")}</p>
      ) : (
        <ul className="grid gap-1.5">
          {plan.map((c) => (
            <li
              key={c.name}
              className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm"
            >
              <span>{c.name}</span>
              <span className="flex gap-1">
                {Array.from({ length: c.sections }, (_, i) => (
                  <span
                    key={i}
                    className="bg-muted min-w-5 rounded px-1.5 text-center text-xs"
                  >
                    {sectionName(i)}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
