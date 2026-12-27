"use client";

import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { SectionView } from "@/lib/mock/classes-shared";

import { useClassesActions } from "../actions-provider";

/** Opens the edit dialog for the section shown in the sheet. */
export function EditSectionButton({ section }: { section: SectionView }) {
  const t = useTranslations("Classes.sheet");
  const { permissions, open, preload } = useClassesActions();
  if (!permissions.manageSections) return null;
  return (
    <Button
      variant="outline"
      className="w-fit"
      onClick={(e) => open({ type: "editSection", section }, e.currentTarget)}
      onPointerEnter={() => preload("editSection")}
      onFocus={() => preload("editSection")}
    >
      <Pencil aria-hidden="true" />
      {t("edit")}
    </Button>
  );
}
