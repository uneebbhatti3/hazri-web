"use client";

import { Plus, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useRolesActions } from "./actions-provider";

/** Create role and Invite user, for whoever may. */
export function HeaderActions() {
  const t = useTranslations("Roles.actions");
  const a = useRolesActions();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {a.permissions.manageRoles ? (
        <Button
          variant="outline"
          onClick={a.openCreate}
          onPointerEnter={() => a.preload("create")}
          onFocus={() => a.preload("create")}
        >
          <Plus aria-hidden="true" />
          {t("createRole")}
        </Button>
      ) : null}
      {a.permissions.manageUsers ? (
        <Button
          onClick={() => a.openInvite()}
          onPointerEnter={() => a.preload("invite")}
          onFocus={() => a.preload("invite")}
        >
          <UserPlus aria-hidden="true" />
          {t("invite")}
        </Button>
      ) : null}
    </div>
  );
}
