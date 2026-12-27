// The onboarding client the UI calls. The API replaces this file; see docs/mock-contract-onboarding.md.
// Reads and writes wait about 300 ms in development. Every method checks school.setup, as the API will.
import { can } from "../../config/permissions.ts";

import { addClass, peekSections, snapshotClasses } from "./classes.ts";
import { state as noticeState } from "./notices-store.ts";
import { holder, stamp } from "./onboarding-store.ts";
import {
  CHECKLIST_ITEMS,
  STEPS,
  checkAcademic,
  checkSchool,
  checkTeam,
  countsOf,
  guardStep,
  planClasses,
  unlocked,
  type AcademicDraft,
  type Checklist,
  type ChecklistId,
  type InviteRole,
  type OnboardingState,
  type PlannedClass,
  type SchoolDraft,
  type SetupResult,
  type StepId,
  type TeamDraft,
} from "./onboarding-shared.ts";
import { inviteUser } from "./roles.ts";
import { log, snapshotRoles, store } from "./roles-store.ts";
import type { Errors } from "./school-profile-shared.ts";
import {
  completenessOf,
  type Profile,
  type SectionId,
} from "./school-profile-shared.ts";
import { getSchool } from "./school.ts";
import { profileNow, snapshotProfile } from "./school-profile-store.ts";
import { updateSection } from "./school-profile.ts";
import { getSummary as staffSummary } from "./staff.ts";
import { peek as studentsPeek } from "./students.ts";
import { now } from "./clock.ts";

export * from "./onboarding-shared.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const dev = process.env.NODE_ENV === "development";
/** Seats in each section of a new school. */
export const NEW_SECTION_CAPACITY = 40;

/** Development only: wait, and MOCK_SCENARIO=error. */
async function read<T>(real: () => T): Promise<T> {
  if (dev) await sleep(300);
  if (dev && process.env.MOCK_SCENARIO === "error")
    throw new Error("Simulated error");
  return real();
}

const allowed = (role: string) => can("school.setup", role);
const currentYear = () => Number(now().date.slice(0, 4));
const copy = (s: OnboardingState) => structuredClone(s);

export type SaveResult =
  | { ok: true; state: OnboardingState }
  | { ok: false; error: string; errors?: Errors };

/** The state of setup. Null for anyone but the owner. */
export const getState = (role: string) =>
  read<OnboardingState | null>(() =>
    allowed(role) ? copy(holder().state) : null,
  );

export type Preview = {
  plan: PlannedClass[];
  classes: number;
  sections: number;
};
/** The classes an academic answer would create. The same function builds them on completion. */
export const previewClasses = (draft: AcademicDraft) =>
  read<Preview>(() => {
    const plan = planClasses(draft);
    return { plan, ...countsOf(plan) };
  });

/** The errors of a step's answers, or null when they are good. */
export const validateStep = (
  step: StepId,
  draft: SchoolDraft | AcademicDraft | TeamDraft,
) =>
  read<Errors | null>(() => {
    const c =
      step === "school"
        ? checkSchool(draft as SchoolDraft, { currentYear: currentYear() })
        : step === "academic"
          ? checkAcademic(draft as AcademicDraft, {
              currentYear: currentYear(),
            })
          : step === "team"
            ? checkTeam(draft as TeamDraft)
            : ({ ok: true } as const);
    return c.ok ? null : c.errors;
  });

export type SaveInput = {
  step: StepId;
  /** draft keeps the answers as typed; complete checks them; skip leaves an optional step empty. */
  mode: "draft" | "complete" | "skip";
  draft?: SchoolDraft | AcademicDraft | TeamDraft;
  /** The step the owner moves to, so a return finds them there. */
  next?: StepId;
};

/** Saves a step's answers. A failed save leaves the saved state as it was. */
export async function saveStep(
  role: string,
  input: SaveInput,
): Promise<SaveResult> {
  if (dev) await sleep(300);
  if (dev && process.env.MOCK_SCENARIO === "error")
    return { ok: false, error: "failed" };
  if (!allowed(role)) return { ok: false, error: "forbidden" };
  const s = holder().state;
  if (s.status === "completed") return { ok: false, error: "completed" };
  const { step, mode } = input;
  if (!(STEPS as readonly string[]).includes(step) || step === "review")
    return { ok: false, error: "invalid" };
  if (!unlocked(s, step)) return { ok: false, error: "locked" };

  const next = copy(s);
  next.status = "in_progress";
  next.startedAt ??= stamp();
  let value = input.draft;
  if (mode === "skip") {
    if (step === "school" || step === "academic")
      return { ok: false, error: "required" };
    value = { invites: [] };
    next.steps[step] = "skipped";
  } else if (mode === "complete") {
    const ctx = { currentYear: currentYear() };
    const c =
      step === "school"
        ? checkSchool(value as SchoolDraft, ctx)
        : step === "academic"
          ? checkAcademic(value as AcademicDraft, ctx)
          : checkTeam(value as TeamDraft);
    if (!c.ok) return { ok: false, error: "invalid", errors: c.errors };
    value = c.value;
    next.steps[step] = "completed";
  } else if (next.steps[step] === "not_started")
    next.steps[step] = "in_progress";
  if (value)
    (next.drafts as Record<string, unknown>)[step] = structuredClone(value);

  const to =
    input.next ??
    (mode === "draft" ? next.step : STEPS[STEPS.indexOf(step) + 1]!);
  next.step = unlocked(next, to) ? to : next.step;
  holder().state = next;
  return { ok: true, state: copy(next) };
}

// ---------------------------------------------------------------------------
// Completion
// ---------------------------------------------------------------------------

export type Invitation = {
  name: string;
  email: string;
  roleId: InviteRole;
  link: string;
  expiresAt: string;
};
export type CompleteResult =
  | {
      ok: true;
      already: boolean;
      result: SetupResult;
      invitations: Invitation[];
    }
  | { ok: false; error: string };

export type CompleteOptions = {
  /** Tests and MOCK_SCENARIO=error: throw after this stage, to check that everything is rolled back. */
  failAfter?: "school" | "classes" | "people";
};

async function run(
  role: string,
  opts: CompleteOptions,
): Promise<CompleteResult> {
  const h = holder();
  const s = h.state;
  const ctx = { currentYear: currentYear() };
  const school = s.drafts.school && checkSchool(s.drafts.school, ctx);
  const academic = s.drafts.academic && checkAcademic(s.drafts.academic, ctx);
  const team = checkTeam(s.drafts.team ?? { invites: [] });
  if (
    !school?.ok ||
    !academic?.ok ||
    !team.ok ||
    s.steps.school !== "completed" ||
    s.steps.academic !== "completed"
  )
    return { ok: false, error: "incomplete" };
  const fail =
    opts.failAfter ??
    (dev && process.env.MOCK_SCENARIO === "error" ? "classes" : undefined);

  const undoClasses = snapshotClasses();
  const undoProfile = snapshotProfile();
  const undoRoles = snapshotRoles();
  const sch = getSchool();
  const before = sch.classes.length;
  const undoSchool = () => {
    for (const c of sch.classes.splice(before)) sch.classById.delete(c.id);
    sch.version++;
  };
  try {
    // 1. The school profile, through the School profile client.
    const profile = profileNow();
    const parts: [SectionId, object][] = [
      ["identity", { ...profile.identity, ...school.value.identity }],
      ["contact", { ...profile.contact, ...school.value.contact }],
      ["academic", { ...profile.academic, ...academic.value.academic }],
    ];
    for (const [id, value] of parts) {
      const r = await updateSection(role, id, value as never);
      if (!r.ok) throw new Error(r.error);
    }
    if (fail === "school") throw new Error("Simulated failure");

    // 2. The classes and sections, through the Classes module.
    const plan = planClasses(academic.value);
    for (const c of plan) {
      const r = addClass({
        name: c.name,
        wing: c.wing,
        order: c.order,
        sections: { count: c.sections, capacity: NEW_SECTION_CAPACITY },
      });
      if (!r.ok) throw new Error(r.error);
    }
    // The dashboard counts the school's own sections, so each new one is registered there too.
    for (const v of peekSections()) {
      if (sch.classById.has(v.id)) continue;
      const cls = {
        id: v.id,
        grade: Number(v.className.replace(/\D/g, "")) || 0,
        name: v.label,
        feePaisa: 0,
        challanGenerated: false,
        attendanceMarked: false,
        attendanceBias: 0.95,
      };
      sch.classes.push(cls);
      sch.classById.set(cls.id, cls);
    }
    sch.version++;
    if (fail === "classes") throw new Error("Simulated failure");

    // 3. Invited accounts. Nothing is sent: the invitation is a link to copy.
    const invitations: Invitation[] = [];
    for (const v of team.value.invites) {
      const r = await inviteUser({
        staffId: null,
        name: v.name,
        email: v.email,
        roleId: v.roleId,
        acknowledgeOwner: false,
      });
      if (!r.ok || !r.invitation) throw new Error("invite");
      invitations.push({
        name: v.name,
        email: v.email,
        roleId: v.roleId,
        link: r.invitation.link,
        expiresAt: r.invitation.expiresAt,
      });
    }
    if (fail === "people") throw new Error("Simulated failure");

    const result: SetupResult = {
      ...countsOf(plan),
      invited: invitations.length,
    };
    log(
      "school_setup",
      { type: "school", id: "setup", name: "School" },
      {
        changes: [
          { field: "classes", before: "0", after: String(result.classes) },
          { field: "sections", before: "0", after: String(result.sections) },
          { field: "invited", before: "0", after: String(result.invited) },
        ],
      },
    );
    h.state = {
      ...s,
      status: "completed",
      steps: { ...s.steps, review: "completed" },
      step: "review",
      completedAt: stamp(),
      completedBy:
        store().accounts.find((a) => a.roleId === "owner")?.name ?? "Owner",
      result,
    };
    return { ok: true, already: false, result, invitations };
  } catch {
    // Everything written so far is undone; the answers stay, so the owner can try again.
    undoSchool();
    undoClasses();
    undoProfile();
    undoRoles();
    return { ok: false, error: "failed" };
  }
}

/** Creates the school from the saved answers. Safe to repeat: a finished school is returned as it is. */
export async function complete(
  role: string,
  opts: CompleteOptions = {},
): Promise<CompleteResult> {
  if (dev) await sleep(300);
  if (!allowed(role)) return { ok: false, error: "forbidden" };
  const h = holder();
  if (h.state.status === "completed" && h.state.result)
    return { ok: true, already: true, result: h.state.result, invitations: [] };
  // A second click while the first runs waits for the same run.
  h.running ??= run(role, opts).finally(() => {
    h.running = null;
  });
  return h.running as Promise<CompleteResult>;
}

// ---------------------------------------------------------------------------
// Get started
// ---------------------------------------------------------------------------

/** What the profile needs to print a document; the logo, Urdu name and year are for later. */
const PROFILE_NEEDS = [
  "registration",
  "board",
  "bank",
  "signatory",
  "contact",
  "terms",
];
export const profileReady = (p: Profile) =>
  completenessOf(p)
    .items.filter((i) => PROFILE_NEEDS.includes(i.id))
    .every((i) => i.complete);

/** The owner's checklist, derived from the school's data. Nothing is stored. Null for anyone but the owner. */
export const getStarted = (role: string) =>
  read<Promise<Checklist | null>>(async () => {
    if (!allowed(role)) return null;
    const staff = await staffSummary();
    const done: Record<ChecklistId, boolean> = {
      profile: profileReady(profileNow()),
      teachers: staff.teachers > 0,
      students: studentsPeek().school.students.length > 0,
      principal: store().accounts.some((a) => a.roleId === "principal"),
      notice: noticeState().notices.length > 0,
    };
    const items = CHECKLIST_ITEMS.map((id) => ({ id, done: done[id] }));
    return {
      items,
      done: items.filter((i) => i.done).length,
      total: items.length,
    };
  }).then((p) => p);

export { guardStep };
