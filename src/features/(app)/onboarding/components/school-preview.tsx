"use client";

import { useTranslations } from "next-intl";

import { SchoolLockup } from "@/components/(app)/school-lockup";
import {
  defaultAcademic,
  type SchoolDraft,
} from "@/lib/mock/onboarding-shared";
import { brandingOf, type Profile } from "@/lib/mock/school-profile-shared";

const NOT_YET = {
  leadership: {
    owner: "",
    principal: "",
    principalTitle: "principal",
    signatoryName: "",
    signatoryTitle: "",
    vicePrincipal: "",
  },
  registration: {
    registrationNo: "",
    authority: "",
    board: "none",
    boardCode: "",
    ntn: "",
  },
  bank: {
    bankName: "",
    branch: "",
    accountTitle: "",
    accountNo: "",
    instruction: "",
  },
} as const satisfies Pick<Profile, "leadership" | "registration" | "bank">;

/** The header lockup as the circulars, challans and receipts will print it: the real component, fed by the draft. */
export function SchoolPreview({ value }: { value: SchoolDraft }) {
  const t = useTranslations("Onboarding.school");
  const school = brandingOf({
    ...value,
    ...NOT_YET,
    academic: defaultAcademic("2026-04-01").academic,
  });
  return (
    <section
      aria-labelledby="school-preview"
      className="grid gap-3 rounded-xl border p-4"
    >
      <h2 id="school-preview" className="text-sm font-medium">
        {t("previewHeading")}
      </h2>
      {school.name.trim() ? (
        <SchoolLockup school={school} />
      ) : (
        <p className="text-muted-foreground text-sm">{t("previewEmpty")}</p>
      )}
      <p className="text-muted-foreground text-xs">{t("previewNote")}</p>
    </section>
  );
}
