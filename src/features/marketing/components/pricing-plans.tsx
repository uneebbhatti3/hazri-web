"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { BorderBeam } from "@/components/ui/border-beam";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type PlanCard = {
  id: string;
  name: string;
  body: string;
  /** Formatted price per period, or null for "talk to us". */
  monthly: string | null;
  yearly: string | null;
  points: readonly string[];
  highlighted: boolean;
};

/** Monthly or yearly toggle and the three plan cards (Relink pricing). */
export function PricingPlans({
  plans,
  labels,
}: {
  plans: readonly PlanCard[];
  labels: {
    monthly: string;
    yearly: string;
    save: string;
    perMonth: string;
    perYear: string;
    custom: string;
    popular: string;
    cta: string;
    period: string;
  };
}) {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="flex flex-col items-center gap-10">
      <div
        role="radiogroup"
        aria-label={labels.period}
        className="bg-background shadow-card inline-flex rounded-full border p-1"
      >
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            role="radio"
            aria-checked={yearly === value}
            onClick={() => setYearly(value)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
              yearly === value
                ? "bg-primary text-primary-foreground shadow-glow"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {value ? labels.yearly : labels.monthly}
            {value ? (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs",
                  yearly ? "bg-white/20" : "bg-primary-soft text-primary",
                )}
              >
                {labels.save}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <div className="grid w-full gap-6 lg:grid-cols-3 lg:items-center">
        {plans.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          return (
            <article
              key={plan.id}
              className={cn(
                "relative flex flex-col gap-6 overflow-hidden rounded-xl p-8 text-start",
                plan.highlighted
                  ? "bg-primary text-primary-foreground shadow-float bg-[radial-gradient(120%_80%_at_80%_0%,rgb(255_255_255/0.18),transparent_60%)] lg:py-12"
                  : "card-surface",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-semibold">{plan.name}</h3>
                {plan.highlighted ? (
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold ring-1 ring-white/30">
                    {labels.popular}
                  </span>
                ) : null}
              </div>
              <p
                className={
                  plan.highlighted ? "text-white/85" : "text-muted-foreground"
                }
              >
                {plan.body}
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">
                  {price ?? labels.custom}
                </span>
                {price ? (
                  <span
                    className={
                      plan.highlighted
                        ? "text-white/80"
                        : "text-muted-foreground"
                    }
                  >
                    {yearly ? labels.perYear : labels.perMonth}
                  </span>
                ) : null}
              </p>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({
                    variant: plan.highlighted ? "outline" : "default",
                    size: "touch",
                  }),
                  plan.highlighted &&
                    "text-primary border-white bg-white hover:bg-white/90",
                )}
              >
                {labels.cta}
              </Link>
              <ul className="flex flex-col gap-3">
                {plan.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 size-5 shrink-0 rounded-full p-0.5",
                        plan.highlighted
                          ? "bg-white/20"
                          : "bg-primary-soft text-primary",
                      )}
                    />
                    {point}
                  </li>
                ))}
              </ul>
              {plan.highlighted ? (
                <BorderBeam
                  size={120}
                  duration={8}
                  colorFrom="#ffffff"
                  colorTo="#b9d6ff"
                />
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
