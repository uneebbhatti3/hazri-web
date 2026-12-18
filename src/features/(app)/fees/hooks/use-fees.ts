"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import type { CollectInput, FeesResult } from "@/lib/mock/fees-shared";

import type { AdjustForm, PrintJob } from "../schemas/fees.schema";
import * as service from "../services/fees.service";

/** Runs a write and, when it succeeds, re-renders the page so every card and list shows it. */
function useRefreshing<I, T>(fn: (input: I) => Promise<FeesResult<T>>) {
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.ok) router.refresh();
    },
  });
}

export const useCollect = () =>
  useRefreshing((i: CollectInput) => service.collect(i));
export const useVoidReceipt = () =>
  useRefreshing((i: { number: string; reason: string }) =>
    service.voidReceipt(i.number, i.reason),
  );
export const useAdjustChallan = () =>
  useRefreshing((i: { id: string; input: AdjustForm }) =>
    service.adjustChallan(i.id, i.input),
  );
export const useCancelChallan = () =>
  useRefreshing((i: { id: string; reason: string }) =>
    service.cancelChallan(i.id, i.reason),
  );
export const useGenerateChallans = () =>
  useRefreshing(() => service.generateChallans());

/** Printing reads, so it does not refresh the page. */
export const usePrintDocs = () =>
  useMutation({ mutationFn: (job: PrintJob) => service.print(job) });

export const useStudentSearch = (q: string) =>
  useQuery({
    queryKey: ["fees", "students", q],
    queryFn: () => service.searchStudents(q),
    enabled: q.trim().length >= 2,
    staleTime: 0,
  });

export const useOpenChallans = (studentIds: string[]) =>
  useQuery({
    queryKey: ["fees", "open", studentIds],
    queryFn: () => service.openChallans(studentIds),
    enabled: studentIds.length > 0,
    staleTime: 0,
    gcTime: 0,
  });
