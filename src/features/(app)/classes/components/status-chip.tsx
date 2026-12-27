import { CircleAlert, CircleCheck, Gauge, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import type { SectionStatus } from "@/lib/mock/classes-shared";
import { cn } from "@/lib/utils";

const STATUS = {
  over: { icon: TriangleAlert, tone: "text-danger" },
  full: { icon: CircleAlert, tone: "text-warning" },
  near: { icon: Gauge, tone: "text-warning" },
  available: { icon: CircleCheck, tone: "text-success" },
} as const;

/** Capacity state as an icon and a word, so it never depends on colour. */
export function StatusChip({ status }: { status: SectionStatus }) {
  const t = useTranslations("Classes.status");
  const { icon: Icon, tone } = STATUS[status];
  return (
    <Badge variant="outline" className={cn("gap-1 rounded-md", tone)}>
      <Icon aria-hidden="true" className="size-3" />
      {t(status)}
    </Badge>
  );
}
