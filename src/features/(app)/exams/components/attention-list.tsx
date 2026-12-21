"use client";

import { CircleCheck, Copy } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import type { AttentionItem } from "@/lib/mock/exams-shared";

import { examHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";
import { useDates, useNumbers } from "./shared";

/** Exams that need someone to act. The reminder is copied for the office to send; nothing is sent from here. */
export function AttentionList({ items }: { items: AttentionItem[] }) {
  const t = useTranslations("Exams.attention");
  const dates = useDates();
  const { n } = useNumbers();
  const { announce } = useExamsActions();

  async function copy(teacher: string, exam: string, pending: number) {
    const text = t("reminderText", { teacher, exam, count: n(pending) });
    try {
      await navigator.clipboard.writeText(text);
      announce(t("copied", { teacher }));
    } catch {
      announce(t("copyFailed"));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <CircleCheck aria-hidden="true" className="size-4" />
            {t("empty")}
          </p>
        ) : (
          <ul className="grid gap-4">
            {items.map((item) => (
              <li
                key={`${item.kind}-${item.examId}`}
                className="grid gap-2 border-b pb-4 last:border-b-0 last:pb-0"
              >
                {item.kind === "ready" ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm">
                      <span className="font-medium">{item.name}</span>{" "}
                      {t("ready")}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      render={
                        <Link
                          href={examHref(item.examId, { tab: "results" })}
                        />
                      }
                      nativeButton={false}
                    >
                      {t("review")}
                    </Button>
                  </div>
                ) : null}
                {item.kind === "schedule" ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm">
                      <span className="font-medium">{item.name}</span>{" "}
                      {t("schedule", {
                        date: dates.day(item.startDate),
                        count: n(item.incompleteClasses),
                      })}
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      render={<Link href={examHref(item.examId)} />}
                      nativeButton={false}
                    >
                      {t("fixSchedule")}
                    </Button>
                  </div>
                ) : null}
                {item.kind === "overdue" ? (
                  <>
                    <p className="text-sm">
                      <span className="font-medium">{item.name}</span>{" "}
                      {t("overdue")}
                    </p>
                    <ul className="grid gap-1">
                      {item.teachers.map((tc) => (
                        <li
                          key={tc.id}
                          className="flex flex-wrap items-center justify-between gap-2 text-sm"
                        >
                          <span>
                            {t("teacherPending", {
                              name: tc.name,
                              count: n(tc.pending),
                            })}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              void copy(tc.name, item.name, tc.pending)
                            }
                          >
                            <Copy aria-hidden="true" />
                            {t("copy")}
                            <span className="sr-only"> {tc.name}</span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
