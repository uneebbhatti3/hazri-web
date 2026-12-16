import {
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Layers,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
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
import { getHealth } from "@/lib/mock/timetable";
import { cn } from "@/lib/utils";

import { simulate } from "../../lib/simulate";
import { timetableHref } from "../../lib/params";

/** Whether the timetable itself is sound: each problem with its count, and a link that focuses the board on it. */
export async function HealthPanel() {
  const forced = await simulate("health");
  const [h, t, format] = await Promise.all([
    getHealth(),
    getTranslations("Timetable.health"),
    getFormatter(),
  ]);
  const names = (list: { name: string }[]) =>
    format.list(
      list.slice(0, 2).map((x) => x.name),
      { type: "conjunction" },
    ) + (list.length > 2 ? "…" : "");
  const sectionsWithSubjectIssue = [
    ...new Map(h.subjects.map((s) => [s.sectionId, s])).values(),
  ];

  const items: {
    key: "unassigned" | "clashes" | "over" | "under" | "subjects";
    icon: LucideIcon;
    count: number;
    detail: string;
    href: string;
  }[] = [
    {
      key: "unassigned",
      icon: CircleHelp,
      count: h.unassigned.length,
      detail: [...new Set(h.unassigned.map((u) => u.label))]
        .slice(0, 2)
        .join(", "),
      href: timetableHref({
        view: "section",
        section: h.unassigned[0]?.sectionId,
        issue: "unassigned",
      }),
    },
    {
      key: "clashes",
      icon: TriangleAlert,
      count: h.clashes.length,
      detail: h.clashes[0]
        ? `${h.clashes[0].name} · ${h.clashes[0].sections.join(", ")}`
        : "",
      href: timetableHref({
        view: "section",
        section: h.clashes[0]?.sectionId,
        issue: "clash",
      }),
    },
    {
      key: "over",
      icon: TrendingUp,
      count: h.over.length,
      detail: names(h.over),
      href: timetableHref({
        view: "teacher",
        teacher: h.over[0]?.teacherId,
        issue: "over",
      }),
    },
    {
      key: "under",
      icon: TrendingDown,
      count: h.under.length,
      detail: names(h.under),
      href: timetableHref({
        view: "teacher",
        teacher: h.under[0]?.teacherId,
        issue: "under",
      }),
    },
    {
      key: "subjects",
      icon: Layers,
      count: sectionsWithSubjectIssue.length,
      detail: sectionsWithSubjectIssue
        .map((s) => s.label)
        .slice(0, 2)
        .join(", "),
      href: timetableHref({
        view: "section",
        section: sectionsWithSubjectIssue[0]?.sectionId,
        issue: "subject",
      }),
    },
  ];
  const active = items.filter((i) => i.count > 0);

  if (forced || active.length === 0) {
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
          {active.map(({ key, icon: Icon, count, detail, href }) => (
            <li key={key}>
              <Link
                href={href + "#board"}
                className="hover:bg-muted focus-visible:ring-ring flex items-center gap-3 rounded-lg p-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "bg-warning/10 text-warning flex size-8 shrink-0 items-center justify-center rounded-lg",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="grid flex-1">
                  <span>{t(key)}</span>
                  {detail ? (
                    <span className="text-muted-foreground text-xs">
                      {detail}
                    </span>
                  ) : null}
                </span>
                <span className="text-base font-semibold tabular-nums">
                  {format.number(count)}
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
