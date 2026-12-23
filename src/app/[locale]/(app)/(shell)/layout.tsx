import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

import DashboardLayout from "@/components/(app)/dashboard-layout";
import { RouteGuard } from "@/components/(app)/route-guard";
import { requireSession } from "@/features/(app)/auth";
import { routing } from "@/i18n/routing";
import { sessionAccess } from "@/lib/mock/access";

// The session check reads request cookies, so this segment blocks.
export const instant = false;

export default async function Layout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const user = await requireSession(locale);
  const { granted, roleName } = sessionAccess();
  return (
    <DashboardLayout user={user} granted={granted} roleName={roleName}>
      <RouteGuard granted={granted}>{children}</RouteGuard>
    </DashboardLayout>
  );
}
