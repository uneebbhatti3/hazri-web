import {
  Briefcase,
  GraduationCap,
  School,
  Users,
  type LucideIcon,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Card } from "@/components/ui/card";
import { can, type Permission } from "@/config/permissions";
import { Link } from "@/i18n/navigation";

import { getHeadcount } from "../../data/queries";
import { simulate } from "../../data/simulate";

function Count({
  icon: Icon,
  href,
  permission,
  label,
  value,
}: {
  icon: LucideIcon;
  href: string;
  permission: Permission;
  label: string;
  value: string;
}) {
  const body = (
    <Card
      size="sm"
      className="hover:ring-primary/40 h-full flex-row items-center gap-4 px-4 transition-shadow"
    >
      <span
        aria-hidden="true"
        className="bg-primary-soft text-primary flex size-12 shrink-0 items-center justify-center rounded-lg"
      >
        <Icon className="size-6" />
      </span>
      <div>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        <p className="text-muted-foreground text-sm">{label}</p>
      </div>
    </Card>
  );
  if (!can(permission)) return body;
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      {body}
    </Link>
  );
}

/** Head counts for the school, each linking to its module. */
export async function StatCards() {
  await simulate("statCards");
  const [h, t, format] = await Promise.all([
    getHeadcount(),
    getTranslations("Dashboard.stats"),
    getFormatter(),
  ]);
  return (
    <section
      aria-label={t("label")}
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Count
        icon={GraduationCap}
        href="/dashboard/students"
        permission="students.view"
        label={t("students")}
        value={format.number(h.students)}
      />
      <Count
        icon={Users}
        href="/dashboard/staff"
        permission="staff.view"
        label={t("teachers")}
        value={format.number(h.teachers)}
      />
      <Count
        icon={Briefcase}
        href="/dashboard/staff"
        permission="staff.view"
        label={t("staff")}
        value={format.number(h.staff)}
      />
      <Count
        icon={School}
        href="/dashboard/classes"
        permission="students.view"
        label={t("classes")}
        value={format.number(h.classes)}
      />
    </section>
  );
}
