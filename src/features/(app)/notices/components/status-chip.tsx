import {
  CircleDashed,
  CircleCheck,
  Clock,
  Archive,
  History,
  Pin,
  TriangleAlert,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import type { Status } from "@/lib/mock/notices-shared";

const ICONS = {
  draft: CircleDashed,
  scheduled: Clock,
  published: CircleCheck,
  expired: History,
  archived: Archive,
} as const;

/** Status as text with an icon, never colour alone. */
export function StatusChip({ status }: { status: Status }) {
  const t = useTranslations("Notices.statuses");
  const Icon = ICONS[status];
  return (
    <Badge variant={status === "published" ? "secondary" : "outline"}>
      <Icon aria-hidden="true" />
      {t(status)}
    </Badge>
  );
}

/** The pin and priority marks, each with an accessible name. */
export function Marks({
  pinned,
  important,
}: {
  pinned: boolean;
  important: boolean;
}) {
  const t = useTranslations("Notices.marks");
  return (
    <span className="inline-flex items-center gap-1">
      {important ? (
        <span role="img" aria-label={t("important")} title={t("important")}>
          <TriangleAlert aria-hidden="true" className="text-warning size-4" />
        </span>
      ) : null}
      {pinned ? (
        <span role="img" aria-label={t("pinned")} title={t("pinned")}>
          <Pin aria-hidden="true" className="size-4" />
        </span>
      ) : null}
    </span>
  );
}

export function CategoryChip({ category }: { category: string }) {
  const t = useTranslations("Notices.categories");
  return <Badge variant="outline">{t(category as never)}</Badge>;
}
