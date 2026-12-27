"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useClassesActions } from "./actions-provider";

/** "Add class" and "Add section", shown only to roles that may manage them. */
export function AddButtons() {
  const t = useTranslations("Classes");
  const { permissions, open, preload } = useClassesActions();
  return (
    <div className="flex flex-wrap gap-2">
      {permissions.manageSections ? (
        <Button
          variant="outline"
          onClick={(e) => open({ type: "addSection" }, e.currentTarget)}
          onPointerEnter={() => preload("addSection")}
          onFocus={() => preload("addSection")}
        >
          <Plus aria-hidden="true" />
          {t("addSection")}
        </Button>
      ) : null}
      {permissions.manageClasses ? (
        <Button
          onClick={(e) => open({ type: "addClass" }, e.currentTarget)}
          onPointerEnter={() => preload("addClass")}
          onFocus={() => preload("addClass")}
        >
          <Plus aria-hidden="true" />
          {t("addClass")}
        </Button>
      ) : null}
    </div>
  );
}
