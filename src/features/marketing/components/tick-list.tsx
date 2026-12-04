import { Tick } from "@/components/shared/tick";
import { cn } from "@/lib/utils";

export function TickList({
  items,
  className,
}: {
  items: readonly string[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Tick className="text-primary mt-1" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
