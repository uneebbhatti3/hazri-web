"use client";

import { Copy, Eye, Pencil, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RoleRow } from "@/lib/mock/roles-shared";

import { useDuplicateRole } from "../../hooks/use-roles";
import { useRolesActions } from "../actions-provider";

/** One role: what it is, who has it, how much it allows, and the actions. */
export function RoleCard({ role }: { role: RoleRow }) {
  const t = useTranslations("Roles.roles");
  const a = useRolesActions();
  const duplicate = useDuplicateRole();
  const editable = !role.locked && a.permissions.manageRoles;
  const inUse = role.people > 0;
  const name =
    role.kind === "system" ? t(`systemNames.${role.id}` as never) : role.name;
  const description =
    role.kind === "system"
      ? t(`systemDescriptions.${role.id}` as never)
      : role.description;
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2">
          {name}
          <Badge variant={role.kind === "system" ? "secondary" : "outline"}>
            {t(role.kind)}
          </Badge>
          {role.modified ? (
            <Badge variant="outline">{t("modified")}</Badge>
          ) : null}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-1 text-sm">
        <p>{t("people", { count: role.people })}</p>
        <p>{t("permissions", { granted: role.granted, total: role.total })}</p>
        <p className="text-muted-foreground">{t(`scope.${role.scope}`)}</p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => a.openRole(role.id)}
          onPointerEnter={() => a.preload("role")}
          onFocus={() => a.preload("role")}
        >
          {role.locked || !a.permissions.manageRoles ? (
            <Eye aria-hidden="true" />
          ) : (
            <Pencil aria-hidden="true" />
          )}
          {role.locked || !a.permissions.manageRoles ? t("view") : t("edit")}
        </Button>
        {a.permissions.manageRoles ? (
          <Button
            variant="outline"
            size="sm"
            disabled={duplicate.isPending}
            onClick={async () => {
              const r = await duplicate.mutateAsync(role.id);
              if (r.ok) {
                a.announce(t("duplicated"));
                a.openRole(r.id);
              }
            }}
          >
            <Copy aria-hidden="true" />
            {t("duplicate")}
          </Button>
        ) : null}
        {role.kind === "custom" && editable ? (
          <Button
            variant="outline"
            size="sm"
            disabled={inUse}
            aria-describedby={inUse ? `in-use-${role.id}` : undefined}
            onClick={() => a.openDelete({ id: role.id, name: role.name })}
            onPointerEnter={() => a.preload("confirm")}
            onFocus={() => a.preload("confirm")}
          >
            <Trash2 aria-hidden="true" />
            {t("delete")}
          </Button>
        ) : null}
        {role.kind === "custom" && inUse ? (
          <p
            id={`in-use-${role.id}`}
            className="text-muted-foreground w-full text-xs"
          >
            {t("deleteBlocked", { count: role.people })}
          </p>
        ) : null}
      </CardFooter>
    </Card>
  );
}
