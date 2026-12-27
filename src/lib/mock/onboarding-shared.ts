// Types, step rules, class generation and validation for onboarding. The browser imports this file, so it holds
// no store and no server code. Imports carry ".ts" because node:test runs this file directly.
import type { Wing } from "./classes-shared.ts";
import {
  validateSection,
  type Academic,
  type Contact,
  type Errors,
  type Identity,
  type Level,
  type Term,
} from "./school-profile-shared.ts";

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

/** There is no fees step: the school model has no fee structure to set (see docs/mock-contract-onboarding.md). */
export const STEPS = ["school", "academic", "team", "review"] as const;
export type StepId = (typeof STEPS)[number];
export const REQUIRED: readonly StepId[] = ["school", "academic"];
export const isStep = (v: unknown): v is StepId =>
  typeof v === "string" && (STEPS as readonly string[]).includes(v);

export type StepStatus =
  "not_started" | "in_progress" | "completed" | "skipped";
export type OnboardingStatus = "not_started" | "in_progress" | "completed";

export const MIN_SECTIONS = 1;
export const MAX_SECTIONS = 4;
export const INVITE_ROLES = ["principal", "accountant"] as const;
export type InviteRole = (typeof INVITE_ROLES)[number];

export type SchoolDraft = { identity: Identity; contact: Contact };
export type AcademicDraft = {
  academic: Academic;
  /** Sections in every class, 1 to 4. */
  sections: number;
  /** Sections for single classes, by class name. */
  overrides: Record<string, number>;
};
export type InviteDraft = { name: string; email: string; roleId: InviteRole };
export type TeamDraft = { invites: InviteDraft[] };
export type Drafts = {
  school: SchoolDraft | null;
  academic: AcademicDraft | null;
  team: TeamDraft | null;
};

export type SetupResult = {
  classes: number;
  sections: number;
  invited: number;
};

export type OnboardingState = {
  status: OnboardingStatus;
  step: StepId;
  steps: Record<StepId, StepStatus>;
  drafts: Drafts;
  startedAt: string | null;
  completedAt: string | null;
  completedBy: string | null;
  result: SetupResult | null;
};

export const emptyState = (): OnboardingState => ({
  status: "not_started",
  step: "school",
  steps: {
    school: "not_started",
    academic: "not_started",
    team: "not_started",
    review: "not_started",
  },
  drafts: { school: null, academic: null, team: null },
  startedAt: null,
  completedAt: null,
  completedBy: null,
  result: null,
});

const done = (s: StepStatus) => s === "completed" || s === "skipped";

/** The first step that is not finished: required steps first, then the rest in order. */
export function firstOpenStep(state: OnboardingState): StepId {
  return (
    STEPS.find((id) => REQUIRED.includes(id) && !done(state.steps[id])) ??
    STEPS.find((id) => id !== "review" && !done(state.steps[id])) ??
    "review"
  );
}

/** A step opens when every required step before it is complete. Going back is always allowed. */
export function unlocked(state: OnboardingState, id: StepId): boolean {
  const at = STEPS.indexOf(id);
  return STEPS.slice(0, at).every(
    (s) => !REQUIRED.includes(s) || state.steps[s] === "completed",
  );
}

/** Where the address ?step= really goes. Null means the page may show it as asked. */
export function guardStep(
  state: OnboardingState,
  asked: string | null | undefined,
): StepId | "done" {
  if (state.status === "completed") return "done";
  if (asked === "done" || !isStep(asked)) return state.step;
  return unlocked(state, asked) ? asked : firstOpenStep(state);
}

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------

export type PlannedClass = {
  name: string;
  wing: Wing;
  order: number;
  sections: number;
};

/** Class names and order are the Classes module's own: "Class 1" to "Class 12". Pre-school adds Nursery and Prep. */
export const PRESCHOOL_CLASSES = ["Nursery", "Prep"] as const;
export const className = (grade: number) => `Class ${grade}`;
export const wingOfGrade = (grade: number): Wing =>
  grade <= 5 ? "primary" : grade <= 8 ? "middle" : "secondary";
export const levelOfGrade = (grade: number): Level =>
  grade <= 5 ? "primary" : grade <= 8 ? "middle" : "secondary";
export const sectionName = (i: number) => String.fromCharCode(65 + i);

export function planClasses(d: AcademicDraft): PlannedClass[] {
  const { levels, classesFrom, classesTo } = d.academic;
  const out: PlannedClass[] = [];
  const count = (name: string) =>
    Math.min(
      MAX_SECTIONS,
      Math.max(MIN_SECTIONS, d.overrides[name] ?? d.sections),
    );
  if (levels.includes("preschool"))
    PRESCHOOL_CLASSES.forEach((name, i) =>
      out.push({
        name,
        wing: "primary",
        order: i - PRESCHOOL_CLASSES.length,
        sections: count(name),
      }),
    );
  for (let g = classesFrom; g <= classesTo; g++)
    if (levels.includes(levelOfGrade(g)))
      out.push({
        name: className(g),
        wing: wingOfGrade(g),
        order: g,
        sections: count(className(g)),
      });
  return out;
}

/** The live count on the academic step and the review. Same figures the Classes page shows after setup. */
export const countsOf = (plan: readonly PlannedClass[]) => ({
  classes: plan.length,
  sections: plan.reduce((n, c) => n + c.sections, 0),
});

export const PRESETS = {
  class1to10: { levels: ["primary", "middle", "secondary"], from: 1, to: 10 },
  preschoolTo10: {
    levels: ["preschool", "primary", "middle", "secondary"],
    from: 1,
    to: 10,
  },
  class1to8: { levels: ["primary", "middle"], from: 1, to: 8 },
} as const satisfies Record<
  string,
  { levels: readonly Level[]; from: number; to: number }
>;
export type PresetId = keyof typeof PRESETS;

/** The preset a draft matches, or "custom". */
export function presetOf(a: Academic): PresetId | "custom" {
  const key = (Object.keys(PRESETS) as PresetId[]).find((id) => {
    const p = PRESETS[id];
    return (
      p.from === a.classesFrom &&
      p.to === a.classesTo &&
      p.levels.length === a.levels.length &&
      p.levels.every((l) => (a.levels as readonly Level[]).includes(l))
    );
  });
  return key ?? "custom";
}

// ---------------------------------------------------------------------------
// Defaults
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, "0");
const lastDay = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/** Two terms of six months, from the month the year starts. The owner can edit them. */
export function suggestTerms(startMonth: number, today: string): Term[] {
  const m = Number(today.slice(5, 7));
  const y = Number(today.slice(0, 4)) - (m >= startMonth ? 0 : 1);
  const at = (offset: number) => {
    const month = ((startMonth - 1 + offset) % 12) + 1;
    return { month, year: y + Math.floor((startMonth - 1 + offset) / 12) };
  };
  const end = (offset: number) => {
    const { month, year } = at(offset);
    return `${year}-${pad(month)}-${pad(lastDay(year, month))}`;
  };
  const start = (offset: number) => {
    const { month, year } = at(offset);
    return `${year}-${pad(month)}-01`;
  };
  return [
    { id: "t1", name: "Term 1", start: start(0), end: end(5) },
    { id: "t2", name: "Term 2", start: start(6), end: end(11) },
  ];
}

export function defaultAcademic(today: string): AcademicDraft {
  const p = PRESETS.class1to10;
  return {
    academic: {
      levels: [...p.levels],
      classesFrom: p.from,
      classesTo: p.to,
      startMonth: 4,
      terms: suggestTerms(4, today),
      offDays: [0],
    },
    sections: 2,
    overrides: {},
  };
}

export function defaultSchool(): SchoolDraft {
  return {
    identity: {
      nameEn: "",
      nameUr: "",
      shortName: "",
      tagline: "",
      logo: null,
      establishedYear: null,
      type: "private",
      genderMix: "co",
      medium: "english",
    },
    contact: {
      addressEn: [],
      addressUr: [],
      area: "",
      city: "",
      province: "punjab",
      postalCode: "",
      phone: "",
      phone2: "",
      whatsapp: "",
      email: "",
      website: "",
      officeHours: "",
    },
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Checked<T> = { ok: true; value: T } | { ok: false; errors: Errors };

/** The School profile's own rules, plus the phone, which setup requires. */
export function checkSchool(
  d: SchoolDraft,
  ctx: { currentYear: number },
): Checked<SchoolDraft> {
  const errors: Errors = {};
  const id = validateSection("identity", d.identity, ctx);
  const co = validateSection("contact", d.contact, ctx);
  if (!id.ok) Object.assign(errors, id.errors);
  if (!co.ok) Object.assign(errors, co.errors);
  if (!d.contact.phone.trim()) errors.phone = "required";
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      identity: (id as { ok: true; value: Identity }).value,
      contact: (co as { ok: true; value: Contact }).value,
    },
  };
}

export function checkAcademic(
  d: AcademicDraft,
  ctx: { currentYear: number },
): Checked<AcademicDraft> {
  const errors: Errors = {};
  const a = validateSection("academic", d.academic, ctx);
  if (!a.ok) Object.assign(errors, a.errors);
  const bad = (n: number) =>
    !Number.isInteger(n) || n < MIN_SECTIONS || n > MAX_SECTIONS;
  if (bad(d.sections)) errors.sections = "sections";
  for (const [name, n] of Object.entries(d.overrides))
    if (bad(n)) errors[`overrides.${name}`] = "sections";
  if (a.ok && planClasses({ ...d, academic: a.value }).length === 0)
    errors.levels = "levels";
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    value: { ...d, academic: (a as { ok: true; value: Academic }).value },
  };
}

export function checkTeam(d: TeamDraft): Checked<TeamDraft> {
  const errors: Errors = {};
  const seen = new Set<string>();
  const invites = d.invites.map((v, i) => {
    const name = v.name.trim().replace(/\s+/g, " ");
    const email = v.email.trim().toLowerCase();
    if (!name || name.length > 80) errors[`invites.${i}.name`] = "required";
    if (!EMAIL.test(email)) errors[`invites.${i}.email`] = "email";
    else if (seen.has(email)) errors[`invites.${i}.email`] = "emailTaken";
    seen.add(email);
    if (!(INVITE_ROLES as readonly string[]).includes(v.roleId))
      errors[`invites.${i}.roleId`] = "invalid";
    return { ...v, name, email };
  });
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { invites } };
}

// ---------------------------------------------------------------------------
// Get started
// ---------------------------------------------------------------------------

export const CHECKLIST_ITEMS = [
  "profile",
  "teachers",
  "students",
  "principal",
  "notice",
] as const;
export type ChecklistId = (typeof CHECKLIST_ITEMS)[number];
export type ChecklistItem = { id: ChecklistId; done: boolean };
export type Checklist = { items: ChecklistItem[]; done: number; total: number };

export const HREF_OF: Record<ChecklistId, string> = {
  profile: "/school-profile",
  teachers: "/staff",
  students: "/students",
  principal: "/roles?invite=1",
  notice: "/notices?create=1",
};
