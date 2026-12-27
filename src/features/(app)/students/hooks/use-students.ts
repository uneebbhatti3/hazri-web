"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type {
  AdmissionInput,
  EditInput,
  SectionInput,
  WithdrawInput,
} from "../schemas/student.schema";
import type { ActionResult } from "../server/actions";
import * as service from "../services/students.service";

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

export const useAdmit = () =>
  useRefreshing((i: AdmissionInput) => service.admitStudent(i));
export const useUpdate = (id: string) =>
  useRefreshing((i: EditInput) => service.updateStudent(id, i));
export const useChangeSection = (id: string) =>
  useRefreshing((i: SectionInput) => service.changeSection(id, i));
export const useWithdraw = (id: string) =>
  useRefreshing((i: WithdrawInput) => service.withdrawStudent(id, i));

/** Sections with seats left, loaded when a form opens. */
export const useSectionOptions = () =>
  useQuery({
    queryKey: ["students", "section-options"],
    queryFn: () => service.getSectionOptions(),
    staleTime: 0,
  });

export const useNextRoll = (sectionId: string) =>
  useQuery({
    queryKey: ["students", "next-roll", sectionId],
    queryFn: () => service.getNextRoll(sectionId),
    enabled: sectionId !== "",
    staleTime: 0,
  });

/** An existing guardian with this phone, for linking siblings. */
export const useGuardianByPhone = (phone: string, enabled: boolean) =>
  useQuery({
    queryKey: ["students", "guardian", phone],
    queryFn: () => service.findGuardian(phone),
    enabled,
    staleTime: 0,
  });

export const useStudent = (id: string | null) =>
  useQuery({
    queryKey: ["students", "student", id],
    queryFn: () => service.getStudent(id!),
    enabled: id !== null,
    staleTime: 0,
  });
