"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import type { ExamsResult, SaveMarksInput } from "@/lib/mock/exams-shared";

import type { ExamForm, PaperForm, PrintJob } from "../schemas/exams.schema";
import * as service from "../services/exams.service";

/** Runs a write and, when it succeeds, re-renders the page so every card, tab and list shows it. */
function useRefreshing<I, T>(fn: (input: I) => Promise<ExamsResult<T>>) {
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.ok) router.refresh();
    },
  });
}

export const useCreateExam = () =>
  useRefreshing((i: ExamForm) => service.createExam(i));
export const useUpdateExam = () =>
  useRefreshing((i: { id: string; input: ExamForm }) =>
    service.updateExam(i.id, i.input),
  );
export const useDeleteExam = () =>
  useRefreshing((id: string) => service.deleteExam(id));
export const useAddPaper = () =>
  useRefreshing((i: { examId: string; input: PaperForm }) =>
    service.addPaper(i.examId, i.input),
  );
export const useUpdatePaper = () =>
  useRefreshing((i: { examId: string; paperId: string; input: PaperForm }) =>
    service.updatePaper(i.examId, i.paperId, i.input),
  );
export const useRemovePaper = () =>
  useRefreshing((i: { examId: string; paperId: string }) =>
    service.removePaper(i.examId, i.paperId),
  );
export const useAutoFill = () =>
  useRefreshing((examId: string) => service.autoFill(examId));
export const useSaveMarks = () =>
  useRefreshing((i: SaveMarksInput) => service.saveMarks(i));
export const useSaveRemark = () =>
  useRefreshing((i: { examId: string; pupilId: string; text: string }) =>
    service.saveRemark(i.examId, i.pupilId, i.text),
  );
export const usePublish = () =>
  useRefreshing((id: string) => service.publish(id));
export const useUnpublish = () =>
  useRefreshing((i: { id: string; reason: string }) =>
    service.unpublish(i.id, i.reason),
  );

/** Printing and exporting read, so they do not refresh the page. */
export const usePrintDocs = () =>
  useMutation({ mutationFn: (job: PrintJob) => service.print(job) });
export const useExportCsv = () =>
  useMutation({
    mutationFn: (f: Parameters<typeof service.exportCsv>[0]) =>
      service.exportCsv(f),
  });

/** The marks sheet loads when its sheet opens, and always fresh. */
export const useMarksSheet = (
  examId: string,
  sectionId: string,
  subject: string,
  enabled: boolean,
) =>
  useQuery({
    queryKey: ["exams", "sheet", examId, sectionId, subject],
    queryFn: () => service.marksSheet(examId, sectionId, subject),
    enabled,
    staleTime: 0,
    gcTime: 0,
  });

export const useReportCard = (
  examId: string,
  pupilId: string,
  enabled: boolean,
) =>
  useQuery({
    queryKey: ["exams", "card", examId, pupilId],
    queryFn: () => service.reportCard(examId, pupilId),
    enabled,
    staleTime: 0,
    gcTime: 0,
  });

export const usePublishCheck = (examId: string, enabled: boolean) =>
  useQuery({
    queryKey: ["exams", "check", examId],
    queryFn: () => service.publishCheck(examId),
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
