/** A progress ring with its value in the middle. `value` is 0 to 1; `label` is the formatted value. */
export function Ring({ value, label }: { value: number; label: string }) {
  return (
    <div className="relative size-20 shrink-0">
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className="size-full -rotate-90"
      >
        <circle
          cx="18"
          cy="18"
          r="15.9155"
          fill="none"
          strokeWidth="3"
          className="stroke-white/20"
        />
        <circle
          cx="18"
          cy="18"
          r="15.9155"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${Math.min(Math.max(value, 0), 1) * 100} 100`}
          className="stroke-white"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">
        {label}
      </span>
    </div>
  );
}
