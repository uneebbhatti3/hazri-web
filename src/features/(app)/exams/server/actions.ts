"use server";

import { getLocale } from "next-intl/server";

import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/exams";
import {
  ExamsError,
  type Exam,
  type ExamFilters,
  type ExamsResult,
  type MarksSheet,
  type Paper,
  type PublishCheck,
  type ReportCard,
  type ScheduleView,
  type Tabulation,
} from "@/lib/mock/exams-shared";

import {
  examSchema,
  marksSchema,
  paperSchema,
  printSchema,
  reasonSchema,
  remarkSchema,
} from "../schemas/exams.schema";

import { getActor } from "./actor";

// The API is the real authority; the data layer checks the permission, the teacher's own subjects and the
// parent's own children, standing in for it.

export type PrintDocs =
  | { kind: "cards"; cards: ReportCard[] }
  | { kind: "gazette"; sheet: Tabulation }
  | { kind: "dateSheet"; sheets: ScheduleView[]; grade: number | null };

const invalid = (field?: string): ExamsResult<never> => ({
  ok: false,
  code: "EXAMS_INVALID",
  detail: "invalid",
  field,
});

/** In development a write takes a moment, like a network call. MOCK_LATENCY=0 turns it off. */
async function latency() {
  if (process.env.NODE_ENV !== "development") return;
  const ms = Number(process.env.MOCK_LATENCY ?? 300);
  if (ms > 0) await new Promise((r) => setTimeout(r, ms));
}

async function run<T>(
  fn: () => T,
  { slow = false }: { slow?: boolean } = {},
): Promise<ExamsResult<T>> {
  await requireSession((await getLocale()) as Locale);
  if (slow) await latency();
  try {
    return { ok: true, value: fn() };
  } catch (e) {
    if (!(e instanceof ExamsError)) throw e;
    return {
      ok: false,
      code: e.code,
      detail: e.detail,
      field: e.field,
      count: e.count,
    };
  }
}

export async function createExamAction(
  input: unknown,
): Promise<ExamsResult<Exam>> {
  const p = examSchema.safeParse(input);
  if (!p.success) return invalid(String(p.error.issues[0]?.path[0] ?? ""));
  return run(() => db.createExam(getActor(), p.data), { slow: true });
}

export async function updateExamAction(
  id: string,
  input: unknown,
): Promise<ExamsResult<Exam>> {
  const p = examSchema.safeParse(input);
  if (!p.success) return invalid(String(p.error.issues[0]?.path[0] ?? ""));
  return run(() => db.updateExam(getActor(), id, p.data), { slow: true });
}

export async function deleteExamAction(id: string): Promise<ExamsResult<null>> {
  return run(
    () => {
      db.deleteExam(getActor(), id);
      return null;
    },
    { slow: true },
  );
}

export async function addPaperAction(
  examId: string,
  input: unknown,
): Promise<ExamsResult<Paper>> {
  const p = paperSchema.safeParse(input);
  if (!p.success) return invalid(String(p.error.issues[0]?.path[0] ?? ""));
  return run(() => db.addPaper(getActor(), examId, p.data), { slow: true });
}

export async function updatePaperAction(
  examId: string,
  paperId: string,
  input: unknown,
): Promise<ExamsResult<Paper>> {
  const p = paperSchema.safeParse(input);
  if (!p.success) return invalid(String(p.error.issues[0]?.path[0] ?? ""));
  return run(() => db.updatePaper(getActor(), examId, paperId, p.data), {
    slow: true,
  });
}

export async function removePaperAction(
  examId: string,
  paperId: string,
): Promise<ExamsResult<null>> {
  return run(
    () => {
      db.removePaper(getActor(), examId, paperId);
      return null;
    },
    { slow: true },
  );
}

export async function autoFillAction(
  examId: string,
): Promise<ExamsResult<number>> {
  return run(() => db.autoFill(getActor(), examId), { slow: true });
}

export async function saveMarksAction(
  input: unknown,
): Promise<ExamsResult<{ changed: number; status: Exam["status"] }>> {
  const p = marksSchema.safeParse(input);
  if (!p.success) return invalid();
  return run(() => db.saveMarks(getActor(), p.data), { slow: true });
}

export async function saveRemarkAction(
  examId: string,
  pupilId: string,
  text: unknown,
): Promise<ExamsResult<null>> {
  const p = remarkSchema.safeParse(text);
  if (!p.success) return invalid("remark");
  return run(
    () => {
      db.saveRemark(getActor(), examId, pupilId, p.data);
      return null;
    },
    { slow: true },
  );
}

export async function publishAction(id: string): Promise<ExamsResult<Exam>> {
  return run(() => db.publish(getActor(), id), { slow: true });
}

export async function unpublishAction(
  id: string,
  reason: unknown,
): Promise<ExamsResult<Exam>> {
  const p = reasonSchema.safeParse(reason);
  if (!p.success)
    return {
      ok: false,
      code: "EXAMS_REASON_REQUIRED",
      detail: "",
      field: "reason",
    };
  return run(() => db.unpublish(getActor(), id, p.data), { slow: true });
}

// Reads the browser asks for when a sheet or dialog opens.

export async function marksSheetAction(
  examId: string,
  sectionId: string,
  subject: string,
): Promise<ExamsResult<MarksSheet>> {
  return run(() => db.marksSheet(getActor(), examId, sectionId, subject));
}

export async function reportCardAction(
  examId: string,
  pupilId: string,
): Promise<ExamsResult<ReportCard>> {
  return run(() => db.reportCard(getActor(), examId, pupilId));
}

export async function publishCheckAction(
  examId: string,
): Promise<ExamsResult<PublishCheck>> {
  return run(() => db.publishCheck(getActor(), examId));
}

export async function exportAction(
  filters: ExamFilters,
): Promise<ExamsResult<string>> {
  return run(() => db.exportExams(getActor(), filters));
}

export async function printAction(
  input: unknown,
): Promise<ExamsResult<PrintDocs>> {
  const p = printSchema.safeParse(input);
  if (!p.success) return invalid();
  const job = p.data;
  return run<PrintDocs>(() => {
    const actor = getActor();
    if (job.kind === "cards") {
      if (job.pupilId) {
        // One card: allowed to whoever may read it (a parent prints their own child's).
        return {
          kind: "cards",
          cards: [db.reportCard(actor, job.examId, job.pupilId)],
        };
      }
      return {
        kind: "cards",
        cards: db.reportCards(actor, job.examId, job.sectionId ?? ""),
      };
    }
    if (job.kind === "gazette")
      return {
        kind: "gazette",
        sheet: db.tabulation(actor, job.examId, job.sectionId),
      };
    const sheets = db.dateSheets(actor, job.examIds);
    return {
      kind: "dateSheet",
      grade: job.grade ?? null,
      sheets: job.grade
        ? sheets.map((s) => ({
            ...s,
            classes: s.classes.filter((c) => c.grade === job.grade),
          }))
        : sheets,
    };
  });
}
