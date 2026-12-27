import { Suspense } from "react";

import { CardBoundary } from "@/components/(app)/card-boundary";

/** Masonry: cards keep their own height and pack into columns, two from lg up. */
export function Masonry({ children }: { children: React.ReactNode }) {
  return <div className="gap-4 lg:columns-2">{children}</div>;
}

/** A card in the masonry, with its own Suspense boundary and skeleton. */
export function Tile({
  fallback,
  children,
}: {
  fallback: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 break-inside-avoid">
      <CardBoundary>
        <Suspense fallback={fallback}>{children}</Suspense>
      </CardBoundary>
    </div>
  );
}
