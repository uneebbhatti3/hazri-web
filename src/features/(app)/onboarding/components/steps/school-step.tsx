"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

import { FieldGroup } from "@/components/ui/field";
// The School profile index re-exports a server page, so a client component imports its forms entry.
// eslint-disable-next-line no-restricted-imports
import {
  ContactForm,
  IdentityForm,
} from "@/features/(app)/school-profile/forms";
import type { SchoolDraft } from "@/lib/mock/onboarding-shared";
import type { Errors } from "@/lib/mock/school-profile-shared";

import { PreviewSkeleton } from "../skeleton/skeletons";

const SchoolPreview = dynamic(
  () => import("../school-preview").then((m) => m.SchoolPreview),
  { loading: () => <PreviewSkeleton /> },
);

/** Step 1. The School profile's own identity and contact forms, so the two screens cannot disagree. */
export function SchoolStep({
  value,
  errors,
  onChange,
}: {
  value: SchoolDraft;
  errors: Errors;
  onChange: (v: SchoolDraft) => void;
}) {
  const t = useTranslations("Onboarding.school");
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid gap-6">
        <FieldGroup>
          <IdentityForm
            initial={value.identity}
            errors={errors}
            change={(identity) => onChange({ ...value, identity })}
          />
        </FieldGroup>
        <FieldGroup>
          <h2 className="text-sm font-medium">{t("contactHeading")}</h2>
          <ContactForm
            initial={value.contact}
            errors={errors}
            change={(contact) => onChange({ ...value, contact })}
          />
        </FieldGroup>
      </div>
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <SchoolPreview value={value} />
      </aside>
    </div>
  );
}
