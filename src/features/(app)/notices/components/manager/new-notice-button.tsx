"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useNoticeActions } from "../actions-provider";

export function NewNoticeButton() {
  const t = useTranslations("Notices.header");
  const a = useNoticeActions();
  if (!a.permissions.create) return null;
  return (
    <Button onClick={a.openCreate}>
      <Plus aria-hidden="true" />
      {t("create")}
    </Button>
  );
}
