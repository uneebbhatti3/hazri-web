"use client";

import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import type { SectionId } from "@/lib/mock/school-profile-shared";

import { useSchoolActions } from "./actions-provider";

/** Shown only to a role that may edit the section. `?edit=<section>` opens the same form. */
export function EditButton({
  section,
  label,
}: {
  section: SectionId;
  label: string;
}) {
  const t = useTranslations("School");
  const a = useSchoolActions();
  if (!a.editable[section]) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      aria-label={t("editSection", { section: label })}
      onClick={() => a.edit(section)}
      onPointerEnter={a.preload}
      onFocus={a.preload}
    >
      <Pencil aria-hidden="true" />
      {t("edit")}
    </Button>
  );
}
