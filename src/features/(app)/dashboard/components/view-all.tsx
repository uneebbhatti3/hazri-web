import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { can, type Permission } from "@/config/permissions";
import { Link } from "@/i18n/navigation";

/** "View all" link to a module. Hidden when the role lacks `permission`. */
export function ViewAll({
  href,
  permission,
}: {
  href: string;
  permission: Permission;
}) {
  const t = useTranslations("Dashboard");
  if (!can(permission)) return null;
  return (
    <Link
      href={href}
      className="text-primary focus-visible:ring-ring inline-flex items-center gap-1 rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
    >
      {t("viewAll")}
      <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
    </Link>
  );
}
