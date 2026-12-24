import { Skeleton } from "@/components/ui/skeleton";

/** A step's form: four fields. Sized like the real one so nothing jumps. */
export function StepSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="grid gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}

/** The preview panel: a card of lines. */
export function PreviewSkeleton() {
  return (
    <div className="grid gap-3 rounded-xl border p-4" aria-hidden="true">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

/** The review's summary cards. */
export function ReviewSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-32 w-full rounded-xl" />
      ))}
    </div>
  );
}

/** The whole wizard, until the saved state arrives. */
export function WizardSkeleton() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 p-4 md:p-6">
      <div className="grid gap-2" aria-hidden="true">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <StepSkeleton />
        <PreviewSkeleton />
      </div>
    </div>
  );
}
