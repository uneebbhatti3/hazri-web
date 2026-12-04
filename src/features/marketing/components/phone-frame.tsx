import type { ReactNode } from "react";

/** A plain CSS phone. The frame is decoration; its content is real markup. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="bg-foreground mx-auto w-full max-w-sm rounded-[2.5rem] p-2.5">
      <div
        aria-hidden="true"
        className="bg-paper/30 mx-auto mb-2.5 h-1.5 w-16 rounded-full"
      />
      <div className="bg-muted overflow-hidden rounded-[2rem]">{children}</div>
    </div>
  );
}
