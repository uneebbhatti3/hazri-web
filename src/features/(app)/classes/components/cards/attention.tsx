import {
  CalendarX,
  ChevronRight,
  CircleCheck,
  UserX,
  Users,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getAttention } from "@/lib/mock/classes";
import { cn } from "@/lib/utils";

import { classesHref } from "../../lib/filters";

import { scope } from "./scope";

const ITEMS: readonly {
  key: "noTeacher" | "over" | "notMarked";
  icon: LucideIcon;
}[] = [
  { key: "noTeacher", icon: UserX },
  { key: "over", icon: Users },
  { key: "notMarked", icon: CalendarX },
];

/** What needs the owner's attention across sections. Each row applies the matching list filter. */
export async function Attention() {
  const [counts, t, format] = await Promise.all([
    getAttention(scope),
    getTranslations("Classes.attention"),
    getFormatter(),
  ]);
  if (ITEMS.every((i) => counts[i.key] === 0)) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={CircleCheck}
      />
    );
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1">
          {ITEMS.map(({ key, icon: Icon }) => (
            <li key={key}>
              <Link
                href={classesHref({ status: key }) + "#list"}
                className="hover:bg-muted focus-visible:ring-ring flex items-center gap-3 rounded-lg p-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    counts[key] > 0
                      ? "bg-warning/10 text-warning"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="flex-1">{t(key)}</span>
                <span className="text-base font-semibold tabular-nums">
                  {format.number(counts[key])}
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="text-muted-foreground size-4 rtl:rotate-180"
                />
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
