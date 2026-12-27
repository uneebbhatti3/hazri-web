"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import type { SlotTarget } from "@/lib/mock/timetable-shared";

import type { ActionResult } from "../server/actions";
import * as service from "../services/timetable.service";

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

export const useEditSlot = () =>
  useRefreshing(
    (i: SlotTarget & { subject: string; teacherId: string | null }) =>
      service.editSlot(i),
  );
export const useClearSlot = () =>
  useRefreshing((i: SlotTarget) => service.clearSlot(i));
export const useAssignSubstitute = () =>
  useRefreshing((i: SlotTarget & { substituteId: string }) =>
    service.assignSubstitute(i),
  );
export const useRemoveSubstitute = () =>
  useRefreshing((i: SlotTarget) => service.removeSubstitute(i));
export const useUpdateBell = () =>
  useRefreshing((i: Parameters<typeof service.updateBellSchedule>[0]) =>
    service.updateBellSchedule(i),
  );

/** Options for the slot dialog, loaded when it opens. */
export const useSlotOptions = (target: SlotTarget) =>
  useQuery({
    queryKey: ["timetable", "slot-options", target],
    queryFn: () => service.getSlotOptions(target),
    staleTime: 0,
  });

/** Substitute suggestions, loaded when the dialog opens. */
export const useSuggestions = (target: SlotTarget) =>
  useQuery({
    queryKey: ["timetable", "suggestions", target],
    queryFn: () => service.getSuggestions(target),
    staleTime: 0,
  });

export const useBellSchedule = () =>
  useQuery({
    queryKey: ["timetable", "bell"],
    queryFn: () => service.getBellSchedule(),
    staleTime: 0,
  });
