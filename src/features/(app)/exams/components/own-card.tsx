"use client";

import { Printer } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { ReportCard } from "@/lib/mock/exams-shared";

import { examHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";
import { ReportCardDocument } from "./report-card";

/** A student's or parent's own report card, with a choice between children and a print button. */
export function OwnCard({
  card,
  kids,
}: {
  card: ReportCard;
  kids: { id: string; name: string }[];
}) {
  const t = useTranslations("Exams.card");
  const { print, printing } = useExamsActions();
  return (
    <div className="grid gap-4">
      {kids.length > 1 ? (
        <nav aria-label={t("children")} className="flex flex-wrap gap-2">
          {kids.map((k) => (
            <Button
              key={k.id}
              variant={k.id === card.pupil.id ? "secondary" : "outline"}
              nativeButton={false}
              render={
                <Link
                  href={examHref(card.exam.id, { student: k.id })}
                  aria-current={k.id === card.pupil.id ? "page" : undefined}
                />
              }
            >
              {k.name}
            </Button>
          ))}
        </nav>
      ) : null}
      <div className="rounded-lg border p-4">
        <ReportCardDocument card={card} />
      </div>
      <Button
        className="justify-self-start"
        disabled={printing}
        onClick={() =>
          print({ kind: "cards", examId: card.exam.id, pupilId: card.pupil.id })
        }
      >
        <Printer aria-hidden="true" />
        {t("print")}
      </Button>
    </div>
  );
}
