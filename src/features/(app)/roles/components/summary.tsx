import { KeyRound, MailQuestion, ShieldCheck, Users } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { cache } from "react";

import { getSummary } from "@/lib/mock/roles";

import { rolesHref } from "../lib/params";

import { Part } from "./part";
import { SummaryCardSkeleton } from "./skeleton/skeletons";
import { Stat } from "./stat-card";

// The four cards share one read per request, each in its own Suspense boundary.
const summary = cache(getSummary);

async function RolesCard() {
  const [s, t, f] = await Promise.all([
    summary(),
    getTranslations("Roles.summary"),
    getFormatter(),
  ]);
  return (
    <Stat
      icon={ShieldCheck}
      label={t("roles")}
      value={f.number(s.roles.system + s.roles.custom)}
      detail={t("rolesDetail", {
        system: s.roles.system,
        custom: s.roles.custom,
      })}
      href={rolesHref({})}
    />
  );
}
async function PeopleCard() {
  const [s, t, f] = await Promise.all([
    summary(),
    getTranslations("Roles.summary"),
    getFormatter(),
  ]);
  return (
    <Stat
      icon={Users}
      label={t("people")}
      value={f.number(s.people)}
      detail={t("peopleDetail")}
      href={rolesHref({ view: "people", status: "active" })}
    />
  );
}
async function InvitationsCard() {
  const [s, t, f] = await Promise.all([
    summary(),
    getTranslations("Roles.summary"),
    getFormatter(),
  ]);
  return (
    <Stat
      icon={MailQuestion}
      label={t("invitations")}
      value={f.number(s.pendingInvitations)}
      detail={
        s.pendingInvitations === 0
          ? t("invitationsNone")
          : t("invitationsDetail")
      }
      href={rolesHref({ view: "people", status: "invited" })}
    />
  );
}
async function OwnersCard() {
  const [s, t, f] = await Promise.all([
    summary(),
    getTranslations("Roles.summary"),
    getFormatter(),
  ]);
  return (
    <Stat
      icon={KeyRound}
      label={t("owners")}
      value={f.number(s.owners)}
      detail={s.owners === 1 ? t("ownersWarning") : t("ownersDetail")}
      href={rolesHref({ view: "people", roleFilter: "owner" })}
    />
  );
}

/** Roles, people with access, pending invitations and owners. */
export async function Summary() {
  const t = await getTranslations("Roles.summary");
  return (
    <section
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {[RolesCard, PeopleCard, InvitationsCard, OwnersCard].map((Card, i) => (
        <Part key={i} fallback={<SummaryCardSkeleton />}>
          <Card />
        </Part>
      ))}
    </section>
  );
}
