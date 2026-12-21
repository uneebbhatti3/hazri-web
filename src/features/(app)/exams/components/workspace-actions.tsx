"use client";

import {
  ClipboardPenLine,
  Pencil,
  Printer,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { TABS, type ExamRow, type Tab } from "@/lib/mock/exams-shared";

import { examHref } from "../lib/params";

import { useExamsActions } from "./exams-actions";

export type EntryLink = { sectionId: string; subject: string; label: string };

/** Edit, enter marks, publish, print and delete, each shown only to a role that may use it. */
export function WorkspaceActions({
  exam,
  entries,
  teacher,
}: {
  exam: ExamRow;
  /** The signed-in teacher's own subject-sections still open for entry. */
  entries: EntryLink[];
  teacher: boolean;
}) {
  const t = useTranslations("Exams.workspace");
  const { can, open, print, printing } = useExamsActions();
  const enterable = can("exams.enter_marks") || can("exams.correct_marks");
  return (
    <div className="flex flex-wrap items-center gap-2">
      {can("exams.update") && exam.status !== "published" ? (
        <Button variant="outline" onClick={() => open({ type: "exam", exam })}>
          <Pencil aria-hidden="true" />
          {t("edit")}
        </Button>
      ) : null}
      {enterable && teacher && exam.status === "draft" ? (
        entries.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
              <ClipboardPenLine aria-hidden="true" />
              {t("enterMarks")}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {entries.map((e) => (
                <DropdownMenuItem
                  key={`${e.sectionId}:${e.subject}`}
                  render={
                    <Link
                      href={examHref(exam.id, {
                        tab: "marks",
                        entry: `${e.sectionId}:${e.subject}`,
                      })}
                    />
                  }
                >
                  {e.subject} · {e.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button variant="outline" disabled>
            <ClipboardPenLine aria-hidden="true" />
            {t("nothingToEnter")}
          </Button>
        )
      ) : null}
      {enterable && !teacher ? (
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={examHref(exam.id, { tab: "marks" })} />}
        >
          <ClipboardPenLine aria-hidden="true" />
          {t("enterMarks")}
        </Button>
      ) : null}
      {can("exams.publish") && exam.status === "ready" ? (
        <Button onClick={() => open({ type: "publish", exam })}>
          <Send aria-hidden="true" />
          {t("publish")}
        </Button>
      ) : null}
      {can("exams.unpublish") && exam.status === "published" ? (
        <Button
          variant="outline"
          onClick={() => open({ type: "unpublish", exam })}
        >
          <Undo2 aria-hidden="true" />
          {t("unpublish")}
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" disabled={printing} />}
        >
          <Printer aria-hidden="true" />
          {t("print")}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => print({ kind: "dateSheet", examIds: [exam.id] })}
          >
            {t("printDateSheet")}
          </DropdownMenuItem>
          {can("exams.print_report_cards") ? (
            <DropdownMenuItem
              render={<Link href={examHref(exam.id, { tab: "results" })} />}
            >
              {t("printCards")}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {can("exams.delete") && exam.canDelete ? (
        <Button
          variant="outline"
          onClick={() => open({ type: "delete", exam, leave: true })}
        >
          <Trash2 aria-hidden="true" />
          {t("delete")}
        </Button>
      ) : null}
    </div>
  );
}

/** The four tabs. The selected one lives in ?tab=. */
export function TabNav({
  id,
  tab,
  tabs,
}: {
  id: string;
  tab: Tab;
  tabs: readonly Tab[];
}) {
  const t = useTranslations("Exams.tabs");
  return (
    <nav aria-label={t("label")} className="flex flex-wrap gap-1 border-b">
      {TABS.filter((x) => tabs.includes(x)).map((x) => (
        <Button
          key={x}
          variant={x === tab ? "secondary" : "ghost"}
          nativeButton={false}
          render={
            <Link
              href={examHref(id, { tab: x })}
              scroll={false}
              aria-current={x === tab ? "page" : undefined}
            />
          }
        >
          {t(x)}
        </Button>
      ))}
    </nav>
  );
}
