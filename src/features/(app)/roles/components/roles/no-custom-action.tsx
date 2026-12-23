"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useRolesActions } from "../actions-provider";

export function NoCustomAction() {
  const t = useTranslations("Roles.actions");
  const a = useRolesActions();
  return <Button onClick={a.openCreate}>{t("createRole")}</Button>;
}
