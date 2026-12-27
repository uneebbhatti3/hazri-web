"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type {
  ChangeRoleInput,
  CreateRoleInput,
  InviteInput,
  RenameRoleInput,
} from "../schemas/roles.schema";
import type { ActionResult } from "../server/actions";
import * as service from "../services/roles.service";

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

export const useCreateRole = () =>
  useRefreshing((i: CreateRoleInput) => service.createRole(i));
export const useUpdateRole = (id: string) =>
  useRefreshing((i: RenameRoleInput) => service.updateRole(id, i));
export const useDuplicateRole = () =>
  useRefreshing((id: string) => service.duplicateRole(id));
export const useDeleteRole = () =>
  useRefreshing((id: string) => service.deleteRole(id));
export const useResetRole = () =>
  useRefreshing((id: string) => service.resetRole(id));
export const useSaveRolePermissions = (id: string) =>
  useRefreshing((i: { permissions: string[]; confirm: boolean }) =>
    service.saveRolePermissions(id, i.permissions, i.confirm),
  );
export const useInviteUser = () =>
  useRefreshing((i: InviteInput) => service.inviteUser(i));
export const useResendInvitation = () =>
  useRefreshing((id: string) => service.resendInvitation(id));
export const useChangeRole = (id: string) =>
  useRefreshing((i: ChangeRoleInput) => service.changeRole(id, i));
export const useDeactivateAccount = () =>
  useRefreshing((id: string) => service.deactivateAccount(id));
export const useReactivateAccount = () =>
  useRefreshing((id: string) => service.reactivateAccount(id));

export const useRoleDetail = (id: string | null) =>
  useQuery({
    queryKey: ["roles", "detail", id],
    queryFn: () => service.getRoleDetail(id!),
    enabled: id !== null,
    staleTime: 0,
  });
export const useMatrix = () =>
  useQuery({
    queryKey: ["roles", "matrix"],
    queryFn: service.getMatrix,
    staleTime: 0,
  });
export const useRoleList = () =>
  useQuery({
    queryKey: ["roles", "list"],
    queryFn: service.getRoles,
    staleTime: 0,
  });
export const useInvitableStaff = () =>
  useQuery({
    queryKey: ["roles", "invitable"],
    queryFn: service.getInvitableStaff,
    staleTime: 0,
  });
