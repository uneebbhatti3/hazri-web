"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type {
  DecideInput,
  EndInput,
  MarkInput,
  RecordLeaveInput,
  StaffInput,
} from "../schemas/staff.schema";
import type { ActionResult } from "../server/actions";
import * as service from "../services/staff.service";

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

export const useAddStaff = () =>
  useRefreshing((i: StaffInput) => service.addStaff(i));
export const useUpdateStaff = (id: string) =>
  useRefreshing((i: StaffInput) => service.updateStaff(id, i));
export const useEndEmployment = (id: string) =>
  useRefreshing((i: EndInput) => service.endEmployment(id, i));
export const useSaveAttendance = () =>
  useRefreshing((i: MarkInput) => service.saveAttendance(i));
export const useRecordLeave = () =>
  useRefreshing((i: RecordLeaveInput) => service.recordLeave(i));
export const useDecideLeave = (id: string) =>
  useRefreshing((i: DecideInput) => service.decideLeave(id, i));
export const useCancelLeave = () =>
  useRefreshing((id: string) => service.cancelLeave(id));

export const useMember = (id: string | null) =>
  useQuery({
    queryKey: ["staff", "member", id],
    queryFn: () => service.getMember(id!),
    enabled: id !== null,
    staleTime: 0,
  });
export const useMarkSheet = (date: string) =>
  useQuery({
    queryKey: ["staff", "mark-sheet", date],
    queryFn: () => service.getMarkSheet(date),
    staleTime: 0,
  });
export const useStaffOptions = () =>
  useQuery({
    queryKey: ["staff", "options"],
    queryFn: () => service.getStaffOptions(),
    staleTime: 0,
  });
export const useBalances = (staffId: string, on: string) =>
  useQuery({
    queryKey: ["staff", "balances", staffId, on],
    queryFn: () => service.getBalances(staffId, on),
    enabled: staffId !== "",
    staleTime: 0,
  });
export const useLeaveRequest = (id: string | null) =>
  useQuery({
    queryKey: ["staff", "request", id],
    queryFn: () => service.getLeaveRequest(id!),
    enabled: id !== null,
    staleTime: 0,
  });
export const useEndImpact = (id: string) =>
  useQuery({
    queryKey: ["staff", "end-impact", id],
    queryFn: () => service.getEndImpact(id),
    staleTime: 0,
  });
