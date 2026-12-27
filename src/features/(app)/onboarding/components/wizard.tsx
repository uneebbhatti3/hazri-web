"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Link, useRouter } from "@/i18n/navigation";
import {
  STEPS,
  defaultAcademic,
  defaultSchool,
  type AcademicDraft,
  type OnboardingState,
  type SchoolDraft,
  type StepId,
  type TeamDraft,
} from "@/lib/mock/onboarding-shared";
import type { Errors } from "@/lib/mock/school-profile-shared";

import { useCompleteSetup, useSaveStep } from "../hooks/use-onboarding";
import { stepHref } from "../lib/params";

import { Progress } from "./progress";
import {
  PreviewSkeleton,
  ReviewSkeleton,
  StepSkeleton,
} from "./skeleton/skeletons";

// Only the open step loads. The next one is fetched as soon as Continue is ready.
const LOADERS = {
  school: () => import("./steps/school-step"),
  academic: () => import("./steps/academic-step"),
  team: () => import("./steps/team-step"),
  review: () => import("./steps/review-step"),
};
const loading = () => (
  <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
    <StepSkeleton />
    <PreviewSkeleton />
  </div>
);
const SchoolStep = dynamic(
  () => import("./steps/school-step").then((m) => m.SchoolStep),
  { loading },
);
const AcademicStep = dynamic(
  () => import("./steps/academic-step").then((m) => m.AcademicStep),
  { loading },
);
const TeamStep = dynamic(
  () => import("./steps/team-step").then((m) => m.TeamStep),
  { loading },
);
const ReviewStep = dynamic(
  () => import("./steps/review-step").then((m) => m.ReviewStep),
  { loading: () => <ReviewSkeleton /> },
);

/** The wizard. The server renders the shell; this keeps the answers and moves between steps. */
export function Wizard({
  initial,
  today,
  step,
}: {
  initial: OnboardingState;
  today: string;
  step: StepId;
}) {
  const t = useTranslations("Onboarding");
  const router = useRouter();
  const save = useSaveStep();
  const complete = useCompleteSetup();
  const [state, setState] = useState(initial);
  const [school, setSchool] = useState<SchoolDraft>(
    initial.drafts.school ?? defaultSchool(),
  );
  const [academic, setAcademic] = useState<AcademicDraft>(
    initial.drafts.academic ?? defaultAcademic(today),
  );
  const [team, setTeam] = useState<TeamDraft>(
    initial.drafts.team ?? { invites: [] },
  );
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<"saveFailed" | "failed" | null>(null);
  const [busy, setBusy] = useState(false);
  const [createError, setCreateError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const dirty = useRef(false);
  const index = STEPS.indexOf(step);
  const prev = STEPS[index - 1];
  const next = STEPS[index + 1];
  const draft =
    step === "school"
      ? school
      : step === "academic"
        ? academic
        : step === "team"
          ? team
          : undefined;
  const { mutate, mutateAsync } = save;

  // Focus moves to the step's heading when the step changes.
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  // The first invalid field takes focus after a failed Continue.
  useEffect(() => {
    if (Object.keys(errors).length)
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

  // Answers are saved quietly a moment after the last change.
  useEffect(() => {
    if (!dirty.current || !draft || step === "review") return;
    const id = setTimeout(() => {
      dirty.current = false;
      mutate(
        { step, mode: "draft", draft, next: step },
        {
          onSuccess: (r) => setNotice(r.ok ? null : "saveFailed"),
          onError: () => setNotice("saveFailed"),
        },
      );
    }, 800);
    return () => clearTimeout(id);
  }, [draft, step, mutate]);

  // The next step is fetched once Continue can work.
  const ready =
    step === "school"
      ? Boolean(
          school.identity.nameEn.trim() &&
          school.contact.city.trim() &&
          school.contact.phone.trim(),
        )
      : step === "academic"
        ? academic.academic.levels.length > 0
        : true;
  useEffect(() => {
    if (ready && next) void LOADERS[next]();
  }, [ready, next]);

  const touch = () => {
    dirty.current = true;
    setErrors({});
    setNotice(null);
  };

  /** Saves this step, then opens `to`. A failed draft save never blocks moving on. */
  async function go(to: StepId, mode: "complete" | "skip" | "draft") {
    setBusy(true);
    setNotice(null);
    try {
      const r = await mutateAsync({
        step,
        mode,
        draft: mode === "skip" ? undefined : draft,
        next: to,
      });
      if (r.ok) {
        dirty.current = false;
        setState(r.state);
        router.push(stepHref(to));
      } else if (r.errors) setErrors(r.errors);
      else if (mode === "draft") {
        setNotice("saveFailed");
        router.push(stepHref(to));
      } else setNotice("failed");
    } catch {
      if (mode === "draft") router.push(stepHref(to));
      else setNotice("failed");
    } finally {
      setBusy(false);
    }
  }

  async function exit() {
    if (step !== "review" && draft) {
      setBusy(true);
      await mutateAsync({ step, mode: "draft", draft, next: step }).catch(
        () => null,
      );
      setBusy(false);
    }
    router.push("/");
  }

  async function create() {
    setCreateError(false);
    try {
      const r = await complete.mutateAsync();
      if (r.ok) router.push(stepHref("done"));
      else setCreateError(true);
    } catch {
      setCreateError(true);
    }
  }

  const creating = complete.isPending;
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 pt-4 md:px-6 md:pt-6">
      <Progress state={state} current={step} />
      <div className="grid gap-1">
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-2xl font-semibold outline-none"
        >
          {t(`steps.${step}.title`)}
        </h1>
        <p className="text-muted-foreground">{t(`steps.${step}.reason`)}</p>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {t("stepOf", { n: index + 1, total: STEPS.length })}.{" "}
        {t(`steps.${step}.name`)}
      </p>
      {notice ? (
        <p role="status" className="text-muted-foreground text-sm">
          {t(`notice.${notice}`)}
        </p>
      ) : null}

      {step === "school" ? (
        <SchoolStep
          value={school}
          errors={errors}
          onChange={(v) => {
            touch();
            setSchool(v);
          }}
        />
      ) : step === "academic" ? (
        <AcademicStep
          value={academic}
          errors={errors}
          today={today}
          onChange={(v) => {
            touch();
            setAcademic(v);
          }}
        />
      ) : step === "team" ? (
        <TeamStep
          value={team}
          errors={errors}
          onChange={(v) => {
            touch();
            setTeam(v);
          }}
        />
      ) : (
        <ReviewStep
          school={school}
          academic={academic}
          team={team}
          steps={state.steps}
          failed={createError}
        />
      )}

      <div className="bg-background/95 sticky bottom-0 -mx-4 flex flex-wrap items-center gap-2 border-t px-4 py-3 backdrop-blur md:mx-0 md:rounded-t-xl md:px-0">
        {prev ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy || creating}
            onClick={() =>
              step === "review"
                ? router.push(stepHref(prev))
                : void go(prev, "draft")
            }
          >
            <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
            {t("back")}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          nativeButton={false}
          className="ms-auto"
          render={
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                void exit();
              }}
            />
          }
        >
          {t("saveExit")}
        </Button>
        {step === "team" ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void go("review", "skip")}
          >
            {t("skip")}
          </Button>
        ) : null}
        {step === "review" ? (
          <Button
            type="button"
            disabled={creating}
            onClick={() => void create()}
          >
            {creating ? (
              <>
                <Spinner aria-hidden="true" />
                {t("creating")}
              </>
            ) : createError ? (
              t("tryAgain")
            ) : (
              t("create")
            )}
          </Button>
        ) : (
          <Button
            type="button"
            disabled={busy}
            onClick={() => void go(next!, "complete")}
          >
            {busy ? <Spinner aria-hidden="true" /> : null}
            {t("continue")}
            <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
          </Button>
        )}
      </div>
    </div>
  );
}
