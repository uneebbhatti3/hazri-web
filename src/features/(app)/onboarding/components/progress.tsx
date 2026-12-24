"use client";

import { Check, Lock, Minus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  STEPS,
  unlocked,
  type OnboardingState,
  type StepId,
} from "@/lib/mock/onboarding-shared";
import { cn } from "@/lib/utils";

import { stepHref } from "../lib/params";

/** Step n of 4 with the step names. Finished steps are links; locked ones are not. Status is always written out. */
export function Progress({
  state,
  current,
}: {
  state: OnboardingState;
  current: StepId;
}) {
  const t = useTranslations("Onboarding");
  return (
    <nav aria-label={t("progress")} className="grid gap-2">
      <p className="text-muted-foreground text-sm">
        {t("stepOf", { n: STEPS.indexOf(current) + 1, total: STEPS.length })}
      </p>
      <ol className="flex flex-wrap gap-2">
        {STEPS.map((id, i) => {
          const status = state.steps[id];
          const open = unlocked(state, id);
          const isCurrent = id === current;
          const word = isCurrent
            ? t("status.current")
            : status === "completed"
              ? t("status.completed")
              : status === "skipped"
                ? t("status.skipped")
                : open
                  ? null
                  : t("status.locked");
          const body = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border text-xs",
                  isCurrent &&
                    "bg-primary text-primary-foreground border-primary",
                )}
              >
                {status === "completed" && !isCurrent ? (
                  <Check className="size-3" />
                ) : status === "skipped" && !isCurrent ? (
                  <Minus className="size-3" />
                ) : !open ? (
                  <Lock className="size-3" />
                ) : (
                  i + 1
                )}
              </span>
              <span className="font-medium">{t(`steps.${id}.name`)}</span>
              {word ? (
                <span className="text-muted-foreground text-xs">{word}</span>
              ) : null}
            </>
          );
          const base =
            "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm";
          return (
            <li key={id}>
              {open && !isCurrent ? (
                <Link
                  href={stepHref(id)}
                  className={cn(
                    base,
                    "hover:bg-muted focus-visible:ring-ring outline-none focus-visible:ring-2",
                  )}
                >
                  {body}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? "step" : undefined}
                  aria-disabled={!open || undefined}
                  className={cn(
                    base,
                    isCurrent && "border-primary",
                    !open && "text-muted-foreground opacity-70",
                  )}
                >
                  {body}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
