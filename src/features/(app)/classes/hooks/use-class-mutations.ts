"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type {
  AssignInput,
  ClassInput,
  SectionInput,
} from "../schemas/class.schema";
import type { ActionResult } from "../server/actions";
import * as service from "../services/classes.service";

/** Runs a mutation and, when it succeeds, re-renders the page so every card and list shows the change. */
function useRefreshing<T>(fn: (input: T) => Promise<ActionResult>) {
  const router = useRouter();
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      if (result.ok) router.refresh();
    },
  });
}

export const useCreateClass = () =>
  useRefreshing((i: ClassInput) => service.createClass(i));
export const useUpdateClass = (id: string) =>
  useRefreshing((i: ClassInput) => service.updateClass(id, i));
export const useDeleteClass = () =>
  useRefreshing((id: string) => service.deleteClass(id));
export const useCreateSection = () =>
  useRefreshing((i: { input: SectionInput; reassign: boolean }) =>
    service.createSection(i.input, i.reassign),
  );
export const useUpdateSection = (id: string) =>
  useRefreshing((i: { input: SectionInput; reassign: boolean }) =>
    service.updateSection(id, i.input, i.reassign),
  );
export const useDeleteSection = () =>
  useRefreshing((id: string) => service.deleteSection(id));
export const useAssignTeacher = () =>
  useRefreshing((i: AssignInput) => service.assignTeacher(i));

/** Classes and teachers for the pickers; only fetched once a form is open. */
export const useFormOptions = (enabled: boolean) =>
  useQuery({
    queryKey: ["classes", "form-options"],
    queryFn: () => service.getFormOptions(),
    enabled,
    staleTime: 0,
  });
