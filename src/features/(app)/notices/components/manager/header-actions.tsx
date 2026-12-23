"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useNoticeActions } from "../actions-provider";

export function HeaderActions({ children }: { children?: React.ReactNode }) {
  const t = useTranslations("Notices.header");
  const a = useNoticeActions();
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      {children}
      {a.permissions.create ? (
        <Button
          onClick={a.openCreate}
          onPointerEnter={() => a.preload("compose")}
          onFocus={() => a.preload("compose")}
        >
          <Plus aria-hidden="true" />
          {t("create")}
        </Button>
      ) : null}
    </div>
  );
}
