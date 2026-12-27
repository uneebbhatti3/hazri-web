// The school profile client the UI calls. The API replaces this file; see docs/mock-contract-school.md.
// Reads and writes wait about 300 ms in development. Every method checks the role's keys, as the API will.
import { can } from "../../config/permissions.ts";

import { now } from "./clock.ts";
import { log, store } from "./roles-store.ts";
import { getSchool, headcount } from "./school.ts";
import {
  bankForMonth,
  brandingNow,
  currentMonth,
  profileNow,
  world,
} from "./school-profile-store.ts";
import {
  SECTIONS,
  completenessOf,
  diffSection,
  validateSection,
  type AtGlance,
  type ChallanHeader,
  type Completeness,
  type HistoryItem,
  type MutationResult,
  type Profile,
  type SchoolBranding,
  type SectionData,
  type SectionId,
} from "./school-profile-shared.ts";
import { peekSections } from "./classes.ts";

export * from "./school-profile-shared.ts";
export { brandingNow };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const dev = process.env.NODE_ENV === "development";
/** Development only: wait, and MOCK_SCENARIO=error. The empty scenario is a smaller school, see the store. */
async function read<T>(real: () => T): Promise<T> {
  if (dev) await sleep(300);
  if (dev && process.env.MOCK_SCENARIO === "error")
    throw new Error("Simulated error");
  return real();
}

export const VIEW_KEY: Record<SectionId, string> = {
  identity: "school.view",
  contact: "school.view",
  leadership: "school.view",
  academic: "school.view",
  registration: "school.view_registration",
  bank: "school.view_bank",
};
export const UPDATE_KEY: Record<SectionId, string> = {
  identity: "school.update",
  contact: "school.update",
  leadership: "school.update",
  academic: "school.update",
  registration: "school.update_registration",
  bank: "school.update_bank",
};
const holds = (role: string, key: string) =>
  can(key as Parameters<typeof can>[0], role);
export const canViewSection = (role: string, s: SectionId) =>
  holds(role, "school.view") && holds(role, VIEW_KEY[s]);
export const canEditSection = (role: string, s: SectionId) =>
  canViewSection(role, s) && holds(role, UPDATE_KEY[s]);

const currentYear = () => Number(now().date.slice(0, 4));

/** Branding for the shell and every document. Needs no school permission and never fails. */
export const getBranding = async (): Promise<SchoolBranding> => {
  if (dev) await sleep(0);
  return brandingNow();
};

/** One section. A role without its key gets nothing: no values, not even masked ones. */
export const getSection = <S extends SectionId>(role: string, id: S) =>
  read<SectionData[S] | null>(() =>
    canViewSection(role, id)
      ? (structuredClone(profileNow()[id]) as SectionData[S])
      : null,
  );

export const getCompleteness = (role: string) =>
  read<Completeness | null>(() =>
    holds(role, "school.view") ? completenessOf(profileNow()) : null,
  );

/** Counts come from the shared layer, so they equal the Classes, Students and Staff pages. */
export const getAtGlance = (role: string) =>
  read<AtGlance | null>(() => {
    if (!holds(role, "school.view")) return null;
    const h = headcount(getSchool());
    return {
      sections: peekSections().length,
      students: h.students,
      teachers: h.teachers,
      staff: h.staff,
    };
  });

/** Change history for the sections this role may see. */
export const getHistory = (role: string, limit = 8) =>
  read<HistoryItem[] | null>(() => {
    if (!holds(role, "school.view")) return null;
    // Events are written by the shared audit store; read them back through its list.
    return historyFor(role).slice(0, limit);
  });

/** Everything a challan header prints: the school and the bank details of each month. Needs fees.view only. */
export const getChallanHeader = (role: string, months: string[]) =>
  read<ChallanHeader | null>(() => {
    if (!holds(role, "fees.view")) return null;
    return {
      school: brandingNow(),
      banks: Object.fromEntries(
        [...new Set(months)].map((m) => [m, bankForMonth(m)]),
      ),
    };
  });

/** Bank details for the preview, only for a role that may open the bank card. */
export const getPreviewBank = (role: string) =>
  read(() =>
    canViewSection(role, "bank") ? bankForMonth(currentMonth()) : null,
  );

export async function updateSection<S extends SectionId>(
  role: string,
  id: S,
  input: SectionData[S],
  confirm = false,
): Promise<MutationResult> {
  if (dev) await sleep(300);
  if (!canEditSection(role, id)) return { ok: false, error: "forbidden" };
  // Registration and bank details are changed deliberately.
  if ((id === "registration" || id === "bank") && !confirm)
    return { ok: false, error: "confirmNeeded" };
  const checked = validateSection(id, input, { currentYear: currentYear() });
  if (!checked.ok)
    return { ok: false, error: "invalid", errors: checked.errors };
  const w = world();
  const before = w.profile[id] as unknown as Record<string, unknown>;
  const after = checked.value as unknown as Record<string, unknown>;
  const changes = diffSection(before, after);
  if (changes.length === 0) return { ok: true };
  (w.profile as Profile)[id] = structuredClone(checked.value) as never;
  if (id === "bank")
    w.bankVersions.push({
      fromMonth: currentMonth(),
      bank: structuredClone(w.profile.bank),
    });
  log(
    "school_updated",
    { type: "school", id, name: "School profile" },
    { changes },
  );
  return { ok: true };
}

// ---------------------------------------------------------------------------

function historyFor(role: string): HistoryItem[] {
  return store()
    .audit.filter(
      (e) =>
        e.targetType === "school" &&
        (SECTIONS as readonly string[]).includes(e.targetId) &&
        canViewSection(role, e.targetId as SectionId),
    )
    .map((e) => ({
      id: e.id,
      at: e.at,
      actorName: e.actorName,
      section: e.targetId as SectionId,
      changes: e.changes,
    }));
}
