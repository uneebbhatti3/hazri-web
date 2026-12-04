import type { ReactNode } from "react";

export const CONTROL_CLASS =
  "border-input bg-background min-h-11 w-full rounded-md border px-3 py-2 text-base aria-invalid:border-danger aria-invalid:border-2";

export function Field({
  id,
  label,
  note,
  error,
  children,
}: {
  id: string;
  label: string;
  note: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}{" "}
        <span className="text-muted-foreground font-normal">({note})</span>
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-danger font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}
