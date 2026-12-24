"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import type { SectionData, SectionId } from "@/lib/mock/school-profile-shared";

import * as service from "../services/school.service";

/** A section's values, loaded when its form opens. */
export const useSection = <S extends SectionId>(id: S) =>
  useQuery({
    queryKey: ["school", id],
    queryFn: async () =>
      (await service.getSection(id)) as SectionData[S] | null,
    staleTime: 0,
    gcTime: 0,
  });

/** Saves a section and, when it works, re-renders the page so every part shows it. */
export function useSaveSection(id: SectionId) {
  const router = useRouter();
  return useMutation({
    mutationFn: (v: { input: unknown; confirm: boolean }) =>
      service.updateSection(id, v.input, v.confirm),
    onSuccess: (r) => {
      if (r.ok) router.refresh();
    },
  });
}
