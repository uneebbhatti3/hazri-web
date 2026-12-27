"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  countsOf,
  planClasses,
  type AcademicDraft,
  type OnboardingState,
  type SchoolDraft,
  type StepId,
  type TeamDraft,
} from "@/lib/mock/onboarding-shared";

import { stepHref } from "../../lib/params";

function Card({
  step,
  title,
  children,
}: {
  step: StepId;
  title: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("Onboarding.review");
  return (
    <section className="grid content-start gap-2 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-medium">{title}</h2>
        <Link
          href={stepHref(step)}
          className="text-sm underline"
          aria-label={t("editStep", { name: title })}
        >
          {t("edit")}
        </Link>
      </div>
      <div className="text-sm">{children}</div>
    </section>
  );
}

/** Step 4. A summary of every answer, each with a way back to its step. The Create action is in the footer. */
export function ReviewStep({
  school,
  academic,
  team,
  steps,
  failed,
}: {
  school: SchoolDraft;
  academic: AcademicDraft;
  team: TeamDraft;
  steps: OnboardingState["steps"];
  failed: boolean;
}) {
  const t = useTranslations("Onboarding.review");
  const tp = useTranslations("School");
  const { classes, sections } = countsOf(planClasses(academic));
  const a = academic.academic;
  return (
    <div className="grid gap-4">
      {failed ? (
        <p
          role="alert"
          className="border-danger text-danger flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          {t("failed")}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card step="school" title={t("school")}>
          <p className="font-medium">{school.identity.nameEn}</p>
          <p>
            {school.contact.city} · {school.contact.phone}
          </p>
          <p className="text-muted-foreground">
            {tp(`types.${school.identity.type}`)} ·{" "}
            {tp(`gender.${school.identity.genderMix}`)} ·{" "}
            {tp(`media.${school.identity.medium}`)}
          </p>
        </Card>
        <Card step="academic" title={t("academic")}>
          <p className="font-medium">{t("counts", { classes, sections })}</p>
          <p>
            {t("terms", { n: a.terms.length })} ·{" "}
            {t("starts", { month: tp(`months.${a.startMonth}` as never) })}
          </p>
        </Card>
        <Card step="team" title={t("team")}>
          {team.invites.length === 0 ? (
            <p className="text-muted-foreground">
              {steps.team === "skipped" ? t("teamSkipped") : t("teamNone")}
            </p>
          ) : (
            <ul className="grid gap-1">
              {team.invites.map((i) => (
                <li key={i.email}>
                  {i.name} · {i.email}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <p className="text-muted-foreground text-sm">{t("note")}</p>
    </div>
  );
}
