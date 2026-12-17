"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { revealSensitive } from "../../services/students.service";

/** A value that is not in the page until someone with permission asks for it. */
export function Sensitive({
  id,
  field,
  mask,
}: {
  id: string;
  field: "bForm" | "medicalNotes";
  mask: string;
}) {
  const t = useTranslations("Students.profile.overview");
  const [value, setValue] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function reveal() {
    const result = await revealSensitive(id);
    if (result) setValue(result[field] ?? "—");
    else setFailed(true);
  }

  return (
    <span className="flex flex-wrap items-center gap-2">
      <span dir="ltr" className="tabular-nums">
        {value ?? mask}
      </span>
      {failed ? (
        <span className="text-danger text-xs">{t("revealFailed")}</span>
      ) : value === null ? (
        <Button variant="ghost" size="xs" onClick={reveal}>
          <Eye aria-hidden="true" />
          {t("reveal")}
        </Button>
      ) : (
        <Button variant="ghost" size="xs" onClick={() => setValue(null)}>
          <EyeOff aria-hidden="true" />
          {t("hide")}
        </Button>
      )}
    </span>
  );
}
