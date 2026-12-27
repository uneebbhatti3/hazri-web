import { getLocale } from "next-intl/server";

import { Forbidden } from "@/components/(app)/route-guard";
import { can, currentRoleId } from "@/config/permissions";
import { requireSession } from "@/features/(app)/auth";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { now } from "@/lib/mock/clock";
import { getState } from "@/lib/mock/onboarding";
import { guardStep, type StepId } from "@/lib/mock/onboarding-shared";
import { store } from "@/lib/mock/roles-store";

import { stepHref } from "../lib/params";

import { DoneScreen } from "./done-screen";
import { Wizard } from "./wizard";

/** The invitations created at setup, read back from the accounts, so the done screen survives a refresh. */
function invitations() {
  const s = store();
  return s.accounts
    .filter(
      (a) =>
        a.status === "invited" &&
        (a.roleId === "principal" || a.roleId === "accountant"),
    )
    .flatMap((a) => {
      const inv = s.invites.get(a.id);
      return inv
        ? [
            {
              name: a.name,
              email: a.email,
              roleId: a.roleId,
              link: inv.link,
              expiresAt: inv.expiresAt,
            },
          ]
        : [];
    });
}

/**
 * The setup wizard. Only the owner opens it. A finished school goes to the dashboard (except the done screen), an
 * unfinished one never sees a step it has not unlocked: the address is corrected to the first open step.
 */
export async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string | string[] }>;
}) {
  const locale = (await getLocale()) as Locale;
  await requireSession(locale);
  if (!can("school.setup")) return <Forbidden />;
  const state = await getState(currentRoleId);
  if (!state) return <Forbidden />;
  const raw = (await searchParams).step;
  const asked = typeof raw === "string" ? raw : undefined;

  if (state.status === "completed") {
    if (asked !== "done") return redirect({ href: "/dashboard", locale });
    return <DoneScreen result={state.result} invitations={invitations()} />;
  }
  const to = guardStep(state, asked) as StepId;
  if (to !== asked) return redirect({ href: stepHref(to), locale });
  return <Wizard initial={state} today={now().date} step={to} />;
}
