import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

import DashboardLayout from "@/components/(app)/dashboard-layout";
import { RouteGuard } from "@/components/(app)/route-guard";
import { requireSession } from "@/features/(app)/auth";
import { can } from "@/config/permissions";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { holder } from "@/lib/mock/onboarding-store";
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
  // The owner of a school that has not finished setting up goes to the wizard. Nobody else is ever sent there.
  // The wizard sends a finished school the other way, so the two cannot loop.
  const setup = holder().state;
  if (can("school.setup") && setup.status !== "completed")
    return redirect({ href: `/onboarding?step=${setup.step}`, locale });
  const { granted, roleName } = sessionAccess();
  return (
    <DashboardLayout user={user} granted={granted} roleName={roleName}>
      <RouteGuard granted={granted}>{children}</RouteGuard>
    </DashboardLayout>
  );
}
