"use server";

import { getLocale } from "next-intl/server";

import { can, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/staff";
import type { MutationResult } from "@/lib/mock/staff-shared";

import { scope } from "../lib/params";
import {
  decideSchema,
  endSchema,
  markSchema,
  recordLeaveSchema,
  staffSchema,
  type StaffInput,
} from "../schemas/staff.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  | MutationResult
  | { ok: false; error: "forbidden" | "invalid"; detail?: string };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };
const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v.trim());

const toMember = (d: StaffInput): db.MemberInput => ({
  name: d.name,
  gender: d.gender,
  dob: d.dob,
  phone: d.phone,
  email: nullIfEmpty(d.email),
  address: d.address,
  cnic: nullIfEmpty(d.cnic),
  emergencyName: nullIfEmpty(d.emergencyName),
  emergencyPhone: nullIfEmpty(d.emergencyPhone),
  qualification: d.qualification,
  experienceYears: d.experienceYears,
  category: d.category,
  designation: d.designation,
  department: d.department,
  employmentType: d.employmentType,
  joinedOn: d.joinedOn,
  contractEndsOn:
    d.employmentType === "contract" ? nullIfEmpty(d.contractEndsOn) : null,
  salaryRupees: d.salaryRupees,
  subjects: d.subjects
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
});

export async function addStaffAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("staff.manage");
  if (denied) return denied;
  const p = staffSchema.safeParse(input);
  return p.success ? db.addStaff(toMember(p.data), scope) : invalid;
}

export async function updateStaffAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("staff.manage");
  if (denied) return denied;
  const p = staffSchema.safeParse(input);
  return p.success ? db.updateStaff(id, toMember(p.data), scope) : invalid;
}

export async function endEmploymentAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("staff.manage");
  if (denied) return denied;
  const p = endSchema.safeParse(input);
  return p.success
    ? db.endEmployment(
        id,
        {
          date: p.data.date,
          reason: p.data.reason,
          notes: nullIfEmpty(p.data.notes),
        },
        scope,
      )
    : invalid;
}

export async function saveAttendanceAction(
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("staff.mark");
  if (denied) return denied;
  const p = markSchema.safeParse(input);
  return p.success ? db.saveAttendance(p.data, scope) : invalid;
}

export async function recordLeaveAction(input: unknown): Promise<ActionResult> {
  const denied = await guard("staff.leave");
  if (denied) return denied;
  const p = recordLeaveSchema.safeParse(input);
  return p.success ? db.recordLeave(p.data, scope) : invalid;
}

export async function decideLeaveAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const denied = await guard("staff.leave");
  if (denied) return denied;
  const p = decideSchema.safeParse(input);
  return p.success
    ? db.decideLeave(
        id,
        { decision: p.data.decision, comment: nullIfEmpty(p.data.comment) },
        scope,
      )
    : invalid;
}

export async function cancelLeaveAction(id: string): Promise<ActionResult> {
  const denied = await guard("staff.leave");
  return denied ?? db.cancelLeave(id, scope);
}

// Data for sheets and dialogs, fetched when they open and not with the page.
export async function getMemberAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.getMember(id, scope) : null;
}
export async function getMarkSheetAction(date: string) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.getMarkSheet(date) : [];
}
export async function getStaffOptionsAction() {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.getStaffOptions() : [];
}
export async function getBalancesAction(staffId: string, on: string) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.balancesOf(staffId, on) : [];
}
export async function getLeaveRequestAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.getLeaveRequest(id, scope) : null;
}
export async function getEndImpactAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.getEndImpact(id) : null;
}
export async function exportStaffAction(
  filters: Parameters<typeof db.exportStaff>[0],
) {
  await requireSession((await getLocale()) as Locale);
  return can("staff.view") ? db.exportStaff(filters) : [];
}
