"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { SectionData } from "@/lib/mock/school-profile-shared";

import { useSection } from "../hooks/use-school";

type Field = {
  [S in "registration" | "bank"]: {
    section: S;
    field: keyof SectionData[S] & string;
  };
}["registration" | "bank"];

/**
 * A masked value with Reveal. The real value is fetched on demand and held in
 * state only while shown: hiding drops it, so it is not left in the page.
 */
export function Reveal({
  masked,
  label,
  ...target
}: { masked: string; label: string } & Field) {
  const t = useTranslations("School");
  const [shown, setShown] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {shown ? (
        <Revealed {...target} fallback={masked} />
      ) : (
        <span dir="ltr" className="tabular-nums">
          {masked}
        </span>
      )}
      <Button
        variant="ghost"
        size="sm"
        aria-pressed={shown}
        aria-label={`${shown ? t("hide") : t("reveal")}: ${label}`}
        onClick={() => setShown((v) => !v)}
      >
        {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        {shown ? t("hide") : t("reveal")}
      </Button>
    </span>
  );
}

// Mounted only while shown, so its query data goes with it (gcTime is 0).
function Revealed({
  section,
  field,
  fallback,
}: Pick<Field, "section" | "field"> & { fallback: string }) {
  const q = useSection(section);
  if (q.isPending) return <Spinner aria-label={fallback} />;
  const value = (q.data as Record<string, unknown> | null)?.[field];
  return (
    <span dir="ltr" className="tabular-nums" aria-live="polite">
      {typeof value === "string" && value ? value : fallback}
    </span>
  );
}
