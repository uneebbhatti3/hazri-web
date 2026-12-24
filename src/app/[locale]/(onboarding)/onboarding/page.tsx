import { Suspense } from "react";

import { OnboardingPage, WizardSkeleton } from "@/features/(app)/onboarding";

// The page only composes: the saved state is read inside the Suspense boundary, never at the top.
export default function Page({
  searchParams,
}: PageProps<"/[locale]/onboarding">) {
  return (
    <Suspense fallback={<WizardSkeleton />}>
      <OnboardingPage searchParams={searchParams} />
    </Suspense>
  );
}
