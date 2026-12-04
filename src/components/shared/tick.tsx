import { cn } from "@/lib/utils";

type MarkProps = {
  className?: string;
  /** Accessible name. Omit when the mark is decorative. */
  label?: string;
};

function a11yProps(label: string | undefined) {
  return label
    ? ({ role: "img", "aria-label": label } as const)
    : ({ "aria-hidden": true } as const);
}

/** The hand-drawn tick. It is not mirrored in right-to-left layouts. */
export function Tick({
  className,
  label,
  animate = false,
}: MarkProps & { animate?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", className)}
      {...a11yProps(label)}
    >
      <path
        d="M3.5 13.2c2 1.3 3.7 3.1 5.1 5.3C11.5 12.6 15.3 8.2 20.7 4.6"
        pathLength={1}
        className={animate ? "tick-draw" : undefined}
      />
    </svg>
  );
}

/** Absent has its own shape, so it never depends on colour alone. */
export function AbsentMark({ className, label }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className={cn("size-5 shrink-0", className)}
      {...a11yProps(label)}
    >
      <path d="M6 6.4c4.1 3.4 8 7.3 11.6 11.4M18.2 6C13.9 9.6 9.9 13.7 6.2 18" />
    </svg>
  );
}
