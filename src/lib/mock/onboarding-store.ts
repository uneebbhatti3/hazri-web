// The onboarding state of the school, held in memory for the running server. The API replaces this file: it
// becomes server state, per school (see docs/mock-contract-onboarding.md). The seeded school has finished setting
// up; MOCK_TENANT=new starts at the first step, MOCK_ONBOARDING=resume part-way, MOCK_ONBOARDING=done finished.
import { now } from "./clock.ts";
import {
  defaultAcademic,
  defaultSchool,
  emptyState,
  planClasses,
  countsOf,
  type OnboardingState,
} from "./onboarding-shared.ts";
import { OWNER_NAME } from "./roles-store.ts";
import { onboardingMode } from "./tenant.ts";
import { TODAY } from "./today.ts";

type Holder = { state: OnboardingState; running: Promise<unknown> | null };
const g = globalThis as unknown as { __hazriOnboarding?: Holder };

export const stamp = () => {
  const c = now();
  return `${c.date}T${c.time}`;
};

function finished(): OnboardingState {
  const s = emptyState();
  const plan = planClasses(defaultAcademic(TODAY));
  return {
    ...s,
    status: "completed",
    step: "review",
    steps: {
      school: "completed",
      academic: "completed",
      team: "skipped",
      review: "completed",
    },
    startedAt: stamp(),
    completedAt: stamp(),
    completedBy: OWNER_NAME,
    result: { ...countsOf(plan), invited: 0 },
  };
}

function seed(): OnboardingState {
  const mode = onboardingMode();
  if (mode === "done") return finished();
  const s = emptyState();
  if (mode === "fresh") return s;
  // Resume: the school step is finished, and the owner is on the academic step.
  const school = defaultSchool();
  school.identity.nameEn = "Sunrise Public School";
  school.contact.city = "Lahore";
  school.contact.phone = "042-35761234";
  return {
    ...s,
    status: "in_progress",
    step: "academic",
    steps: { ...s.steps, school: "completed", academic: "in_progress" },
    drafts: { ...s.drafts, school: structuredClone(school) },
    startedAt: stamp(),
  };
}

export function holder(): Holder {
  if (!g.__hazriOnboarding)
    g.__hazriOnboarding = { state: seed(), running: null };
  return g.__hazriOnboarding;
}
