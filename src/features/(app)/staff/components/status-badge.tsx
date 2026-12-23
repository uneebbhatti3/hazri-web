import {
  CircleCheck,
  CircleDashed,
  CircleX,
  Clock,
  Plane,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import type { DayStatus } from "@/lib/mock/staff-shared";

const LOOK: Record<
  DayStatus,
  {
    icon: LucideIcon;
    tone: string;
    variant: "secondary" | "outline" | "destructive";
  }
> = {
  present: { icon: CircleCheck, tone: "text-success", variant: "secondary" },
  late: { icon: Clock, tone: "text-warning", variant: "outline" },
  absent: { icon: CircleX, tone: "", variant: "destructive" },
  leave: { icon: Plane, tone: "text-gold", variant: "outline" },
  notMarked: { icon: CircleDashed, tone: "", variant: "outline" },
};

/** A day's status: an icon and a word, so it never depends on colour alone. */
export function StatusBadge({ status }: { status: DayStatus }) {
  const t = useTranslations("Staff.status");
  const { icon: Icon, tone, variant } = LOOK[status];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" className={tone} />
      {t(status)}
    </Badge>
  );
}
