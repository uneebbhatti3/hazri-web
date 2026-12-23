import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

/** One headline number. When it has a link, selecting it narrows the view below. */
export function Stat({
  icon: Icon,
  label,
  value,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  href?: string;
}) {
  const card = (
    <Card
      size="sm"
      className="hover:ring-primary/40 h-full gap-1 px-4 transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-sm">{label}</p>
        <span
          aria-hidden="true"
          className="bg-primary-soft text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </Card>
  );
  return href ? (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      {card}
    </Link>
  ) : (
    card
  );
}
