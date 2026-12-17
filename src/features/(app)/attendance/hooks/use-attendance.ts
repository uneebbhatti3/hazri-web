"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import type { CorrectInput, SaveInput } from "@/lib/mock/attendance-shared";

import type { ActionResult } from "../server/actions";
import * as service from "../services/attendance.service";

/** Runs a change and, when it works, re-renders the page so every part shows it. */
function useRefreshing<T>(fn: (input: T) => Promise<ActionResult>) {
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.ok) router.refresh();
    },
  });
}

export const useSave = () =>
  useRefreshing((i: SaveInput) => service.saveSection(i));
export const useCorrect = () =>
  useRefreshing((i: CorrectInput) => service.correctRecord(i));

/** The roster for a section and date, loaded when the sheet opens. */
export const useRoster = (sectionId: string, date: string) =>
  useQuery({
    queryKey: ["attendance", "roster", sectionId, date],
    queryFn: () => service.getRoster(sectionId, date),
    staleTime: 0,
  });

/** Sections for the picker, loaded when it opens. */
export const useSections = (date: string) =>
  useQuery({
    queryKey: ["attendance", "sections", date],
    queryFn: () => service.getSections(date),
    staleTime: 0,
  });
