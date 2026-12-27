"use client";

import { useFormatter, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { AccountRow } from "@/lib/mock/roles-shared";

import { useResendInvitation } from "../../hooks/use-roles";
import { useRolesActions } from "../actions-provider";

/** Change role, deactivate or reactivate, resend an invitation, and the staff record. */
export function RowActions({ account }: { account: AccountRow }) {
  const t = useTranslations("Roles.people");
  const a = useRolesActions();
  const resend = useResendInvitation();
  const format = useFormatter();
  const manage = a.permissions.manageUsers;
  return (
    <div className="flex flex-wrap justify-end gap-1">
      {manage && account.status !== "deactivated" ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => a.openChange(account)}
          onPointerEnter={() => a.preload("change")}
          onFocus={() => a.preload("change")}
        >
          {t("changeRole")}
        </Button>
      ) : null}
      {manage && account.status === "invited" ? (
        <Button
          variant="outline"
          size="sm"
          disabled={resend.isPending}
          onClick={async () => {
            const r = await resend.mutateAsync(account.id);
            if (r.ok && "invitation" in r && r.invitation) {
              a.preload("invite");
              a.openMessage({
                name: account.name,
                link: r.invitation.link,
                expiresAt: format.dateTime(new Date(r.invitation.expiresAt), {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  timeZone: "Asia/Karachi",
                }),
              });
            }
          }}
        >
          {t("resend")}
        </Button>
      ) : null}
      {manage && account.status === "deactivated" ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => a.openReactivate(account)}
          onPointerEnter={() => a.preload("confirm")}
          onFocus={() => a.preload("confirm")}
        >
          {t("reactivate")}
        </Button>
      ) : null}
      {manage && account.status !== "deactivated" ? (
        <Button
          variant="outline"
          size="sm"
          onClick={() => a.openDeactivate(account)}
          onPointerEnter={() => a.preload("confirm")}
          onFocus={() => a.preload("confirm")}
        >
          {t("deactivate")}
        </Button>
      ) : null}
      {account.staffId ? (
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={`/staff/${account.staffId}`} />}
        >
          {t("staffRecord")}
        </Button>
      ) : null}
    </div>
  );
}
