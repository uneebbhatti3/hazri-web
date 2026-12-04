import { cn } from "@/lib/utils";

const TONES = [
  "bg-primary-soft text-primary",
  "bg-success/10 text-success",
  "bg-warning/10 text-warning",
  "bg-sky-2 text-primary-deep",
] as const;

/** Initial in a circle. Decorative: the name is always written beside it. */
export function Avatar({
  name,
  tone = 0,
  className,
}: {
  name: string;
  tone?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        TONES[tone % TONES.length],
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  );
}
