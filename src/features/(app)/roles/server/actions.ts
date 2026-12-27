"use server";

import { getLocale } from "next-intl/server";

import { can, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/roles";
import type {
  ActivityFilters,
  MutationResult,
  PeopleFilters,
} from "@/lib/mock/roles-shared";

import {
  changeRoleSchema,
  createRoleSchema,
  inviteSchema,
  renameRoleSchema,
} from "../schemas/roles.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  | MutationResult
  | { ok: false; error: "forbidden" | "invalid"; detail?: string };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };

export async function createRoleAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("roles.manage");
  if (denied) return denied;
  const p = createRoleSchema.safeParse(input);
  return p.success ? db.createRole(p.data) : invalid;
}
export async function updateRoleAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("roles.manage");
  if (denied) return denied;
  const p = renameRoleSchema.safeParse(input);
  return p.success ? db.updateRole(id, p.data) : invalid;
}
export async function duplicateRoleAction(id: string): Promise<ActionResult> {
  return (await guard("roles.manage")) ?? db.duplicateRole(id);
}
export async function deleteRoleAction(id: string): Promise<ActionResult> {
  return (await guard("roles.manage")) ?? db.deleteRole(id);
}
export async function resetRoleAction(id: string): Promise<ActionResult> {
  return (await guard("roles.manage")) ?? db.resetRole(id);
}
export async function saveRolePermissionsAction(
  id: string,
  permissions: string[],
  confirmSensitive: boolean,
): Promise<ActionResult> {
  const denied = await guard("roles.manage");
  if (denied) return denied;
  if (!Array.isArray(permissions)) return invalid;
  return db.saveRolePermissions(id, permissions, confirmSensitive === true);
}
export async function inviteUserAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("users.manage");
  if (denied) return denied;
  const p = inviteSchema.safeParse(input);
  if (!p.success) return invalid;
  return db.inviteUser({
    staffId: p.data.staffId === "" ? null : p.data.staffId,
    name: p.data.name,
    email: p.data.email,
    roleId: p.data.roleId,
    acknowledgeOwner: p.data.acknowledgeOwner,
  });
}
export async function resendInvitationAction(
  id: string,
): Promise<ActionResult> {
  return (await guard("users.manage")) ?? db.resendInvitation(id);
}
export async function changeRoleAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("users.manage");
  if (denied) return denied;
  const p = changeRoleSchema.safeParse(input);
  return p.success
    ? db.changeRole(id, p.data.roleId, p.data.acknowledgeOwner)
    : invalid;
}
export async function deactivateAccountAction(
  id: string,
): Promise<ActionResult> {
  return (await guard("users.manage")) ?? db.deactivateAccount(id);
}
export async function reactivateAccountAction(
  id: string,
): Promise<ActionResult> {
  return (await guard("users.manage")) ?? db.reactivateAccount(id);
}

export async function getRoleDetailAction(id: string) {
  return can("roles.view") ? db.getRoleDetail(id) : null;
}
export async function getMatrixAction() {
  return can("roles.view") ? db.getMatrix() : null;
}
export async function getRolesAction() {
  return can("roles.view") ? db.listRoles() : [];
}
export async function getInvitableStaffAction() {
  return can("users.view") ? db.getInvitableStaff() : [];
}
export async function getInvitationAction(accountId: string) {
  return can("users.view") ? db.getInvitationFor(accountId) : null;
}
export async function exportAccountsAction(filters: PeopleFilters) {
  return can("users.view") ? db.exportAccounts({ ...filters, page: 1 }) : [];
}
export async function exportAuditAction(filters: ActivityFilters) {
  return can("audit.view") ? db.exportAudit(filters) : [];
}
