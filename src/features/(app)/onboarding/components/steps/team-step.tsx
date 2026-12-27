"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { FieldGroup } from "@/components/ui/field";
// The School profile index re-exports a server page, so a client component imports its forms entry.
// eslint-disable-next-line no-restricted-imports
import { Txt } from "@/features/(app)/school-profile/forms";
import {
  INVITE_ROLES,
  type InviteDraft,
  type InviteRole,
  type TeamDraft,
} from "@/lib/mock/onboarding-shared";
import type { Errors } from "@/lib/mock/school-profile-shared";

type Row = { name: string; email: string };
const blank: Row = { name: "", email: "" };

/** Step 3. The principal and an accountant. Nothing is sent: the owner gets a link to copy once the school exists. */
export function TeamStep({
  value,
  errors,
  onChange,
}: {
  value: TeamDraft;
  errors: Errors;
  onChange: (v: TeamDraft) => void;
}) {
  const t = useTranslations("Onboarding.team");
  const rows = Object.fromEntries(
    INVITE_ROLES.map((r) => [
      r,
      value.invites.find((i) => i.roleId === r) ?? blank,
    ]),
  ) as Record<InviteRole, Row>;
  // Errors are keyed by the invite's place in the list, which holds only the rows that have something in them.
  const filled = INVITE_ROLES.filter((r) => rows[r].name || rows[r].email);
  const set = (role: InviteRole, patch: Partial<Row>) => {
    const next = { ...rows, [role]: { ...rows[role], ...patch } };
    const invites: InviteDraft[] = INVITE_ROLES.filter(
      (r) => next[r].name || next[r].email,
    ).map((r) => ({ roleId: r, ...next[r] }));
    onChange({ invites });
  };
  return (
    <div className="grid max-w-2xl gap-6">
      <p className="bg-muted flex items-start gap-2 rounded-lg p-3 text-sm">
        <MessageCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{t("notSent")}</span>
      </p>
      {INVITE_ROLES.map((role) => {
        const at = filled.indexOf(role);
        return (
          <fieldset key={role} className="grid gap-3 rounded-xl border p-4">
            <legend className="px-1 text-sm font-medium">
              {t(`role.${role}`)}
            </legend>
            <FieldGroup>
              <Txt
                id={`invite-${role}-name`}
                label={t("name")}
                value={rows[role].name}
                error={errors[`invites.${at}.name`]}
                onChange={(name) => set(role, { name })}
              />
              <Txt
                id={`invite-${role}-email`}
                label={t("email")}
                type="email"
                inputMode="email"
                dir="ltr"
                value={rows[role].email}
                error={errors[`invites.${at}.email`]}
                onChange={(email) => set(role, { email })}
              />
            </FieldGroup>
          </fieldset>
        );
      })}
      <p className="text-muted-foreground text-sm">{t("teachersLater")}</p>
    </div>
  );
}
