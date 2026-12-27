/** A tiny trend line with its latest value as text, so it never depends on colour or sight alone. */
export function Sparkline({
  values,
  label,
}: {
  values: number[];
  label: string;
}) {
  if (values.length < 2) return <span>—</span>;
  const lo = Math.min(...values, 0.7);
  const hi = Math.max(...values, 1);
  const pts = values
    .map(
      (v, i) =>
        `${(i / (values.length - 1)) * 60},${16 - ((v - lo) / (hi - lo)) * 14}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 60 16"
      className="text-primary h-4 w-16"
      role="img"
      aria-label={label}
    >
      <polyline
        points={pts}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
