import {
  Gauge,
  GraduationCap,
  Layers,
  School,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getSummary } from "@/lib/mock/classes";

import { classesHref } from "../../lib/filters";

import { scope } from "./scope";

function Stat({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      <Card
        size="sm"
        className="hover:ring-primary/40 h-full flex-row items-center gap-3 px-4 transition-shadow"
      >
        <span
          aria-hidden="true"
          className="bg-primary-soft text-primary flex size-10 shrink-0 items-center justify-center rounded-lg"
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-semibold tabular-nums">{value}</p>
          <p className="text-muted-foreground truncate text-xs">{label}</p>
        </div>
      </Card>
    </Link>
  );
}

/** Six headline numbers for the school's classes. Each one links to the list view it describes. */
export async function Summary() {
  const [s, t, format] = await Promise.all([
    getSummary(scope),
    getTranslations("Classes"),
    getFormatter(),
  ]);
  if (s.classes === 0) {
    return (
      <CardEmpty
        title={t("summary.label")}
        heading={t("empty.noClassesTitle")}
        description={t("empty.noClassesDescription")}
        icon={School}
      />
    );
  }
  const number = (n: number) => format.number(n);
  return (
    <section
      aria-label={t("summary.label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6"
    >
      <Stat
        icon={School}
        label={t("summary.classes")}
        value={number(s.classes)}
        href="/classes#list"
      />
      <Stat
        icon={Layers}
        label={t("summary.sections")}
        value={number(s.sections)}
        href="/classes#list"
      />
      <Stat
        icon={GraduationCap}
        label={t("summary.students")}
        value={number(s.students)}
        href="/classes#list"
      />
      <Stat
        icon={Users}
        label={t("summary.averageStrength")}
        value={format.number(s.averageStrength, { maximumFractionDigits: 1 })}
        href={classesHref({ sort: "strength" }) + "#list"}
      />
      <Stat
        icon={Gauge}
        label={t("summary.capacityUsed")}
        value={format.number(s.capacityUsed, {
          style: "percent",
          maximumFractionDigits: 0,
        })}
        href={classesHref({ status: "nearFull" }) + "#list"}
      />
      <Stat
        icon={UserCheck}
        label={t("summary.withTeacher")}
        value={t("summary.ofTotal", {
          n: number(s.withTeacher),
          total: number(s.sections),
        })}
        href={classesHref({ status: "noTeacher" }) + "#list"}
      />
    </section>
  );
}
