"use server";

import { getLocale } from "next-intl/server";

import { can, currentRoleId, type Permission } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import type { Locale } from "@/i18n/routing";
import * as db from "@/lib/mock/notices";
import type {
  Audience,
  BoardFilters,
  DraftInput,
  Filters,
  MutationResult,
} from "@/lib/mock/notices";

import { noticeSchema } from "../schemas/notice.schema";

// The API is the real authority; these checks stand in for it on the mock.
export type ActionResult =
  | MutationResult
  | { ok: false; error: "forbidden" | "invalid"; detail?: string };

async function guard(permission: Permission): Promise<ActionResult | null> {
  await requireSession((await getLocale()) as Locale);
  return can(permission) ? null : { ok: false, error: "forbidden" };
}
const invalid: ActionResult = { ok: false, error: "invalid" };

/** The form's values as the mock client takes them. */
function toDraft(raw: unknown): DraftInput | null {
  const p = noticeSchema.safeParse(raw);
  if (!p.success) return null;
  const v = p.data;
  if (v.duesDays !== null && !can("notices.target_by_dues")) return null;
  return {
    title: { en: v.en.title, ur: v.ur.title },
    body: { en: v.en.body, ur: v.ur.body },
    category: v.category,
    priority: v.priority,
    pinned: v.pinned,
    audience: {
      groups: v.groups,
      scope: v.scope,
      sections: v.scope === "sections" ? v.sections : [],
      duesDays: v.duesDays,
    },
    expiresOn: v.expiresOn || null,
    when:
      v.mode === "later" ? `${v.date}T${v.time || "09:00"}:00+05:00` : v.mode,
  };
}

export async function createNoticeAction(
  input: unknown,
): Promise<ActionResult> {
  const d = toDraft(input);
  if (!d) return invalid;
  const denied = await guard(
    d.when === "draft" ? "notices.create" : "notices.publish",
  );
  if (denied) return denied;
  const denyCreate = await guard("notices.create");
  return denyCreate ?? db.createNotice(d, currentRoleId);
}
export async function updateNoticeAction(
  id: string,
  input: unknown,
): Promise<ActionResult> {
  const d = toDraft(input);
  if (!d) return invalid;
  const denied = await guard("notices.update");
  if (denied) return denied;
  if (d.when !== "draft") {
    const p = await guard("notices.publish");
    if (p) return p;
  }
  return db.updateNotice(id, d, currentRoleId);
}
export async function publishNowAction(id: string): Promise<ActionResult> {
  return (await guard("notices.publish")) ?? db.publishNow(id, currentRoleId);
}
export async function unpublishAction(id: string): Promise<ActionResult> {
  return (await guard("notices.publish")) ?? db.unpublish(id, currentRoleId);
}
export async function duplicateNoticeAction(id: string): Promise<ActionResult> {
  return (
    (await guard("notices.create")) ?? db.duplicateNotice(id, currentRoleId)
  );
}
export async function deleteNoticeAction(id: string): Promise<ActionResult> {
  return (await guard("notices.delete")) ?? db.deleteNotice(id);
}
export async function markReadAction(id: string): Promise<ActionResult> {
  return (await guard("notices.view")) ?? db.markRead(id, currentRoleId);
}
export async function markAllReadAction(): Promise<ActionResult> {
  return (await guard("notices.view")) ?? db.markAllRead(currentRoleId);
}

// Reads. A manager reads any notice; a reader only what is addressed to them.
export async function getNoticeAction(id: string) {
  await requireSession((await getLocale()) as Locale);
  if (!can("notices.view")) return null;
  return db.getDetail(id, currentRoleId, can("notices.create"));
}
export async function getBoardAction(f: BoardFilters) {
  await requireSession((await getLocale()) as Locale);
  return can("notices.view") ? db.getBoard(currentRoleId, f) : null;
}
export async function getReadStatusAction(id: string) {
  return (await guard("notices.view_read_status"))
    ? null
    : db.getReadStatus(id);
}
export async function listNotYetReadAction(
  id: string,
  page: number,
  pageSize: number,
) {
  return (await guard("notices.view_read_status"))
    ? null
    : db.listNotYetRead(id, page, pageSize);
}
export async function exportNotYetReadAction(id: string) {
  return (await guard("notices.export_recipients"))
    ? null
    : db.exportNotYetRead(id);
}
export async function getHistoryAction(id: string) {
  return (await guard("notices.create")) ? null : db.getHistory(id);
}
export async function estimateReachAction(a: Audience) {
  if (await guard("notices.create")) return null;
  const ok = a.duesDays === null || can("notices.target_by_dues");
  return ok ? db.estimateReach(a) : null;
}
export async function getTemplatesAction() {
  return (await guard("notices.create")) ? [] : db.getTemplates();
}
export async function getSectionOptionsAction() {
  return (await guard("notices.create")) ? [] : db.getSectionOptions();
}
export async function exportNoticesAction(f: Filters) {
  return (await guard("notices.create")) ? [] : db.exportNotices(f);
}
export async function getLetterheadAction() {
  await requireSession((await getLocale()) as Locale);
  return db.letterhead();
}
