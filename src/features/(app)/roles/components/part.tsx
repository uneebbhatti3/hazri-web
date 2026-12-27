import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";

/** One async part of the page: its own error boundary, Suspense and skeleton. */
export function Part({
  fallback,
  children,
}: {
  fallback: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <CardBoundary>
      <Suspense fallback={fallback}>{children}</Suspense>
    </CardBoundary>
  );
}
