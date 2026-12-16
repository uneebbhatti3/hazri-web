import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";

import DashboardLayout from "@/components/(app)/dashboard-layout";
import { requireSession } from "@/features/(app)/auth";
import { routing } from "@/i18n/routing";

// The session check reads request cookies, so this segment blocks.
export const instant = false;

export default async function Layout({
  children,
  params,
}: LayoutProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const user = await requireSession(locale);
  return <DashboardLayout user={user}>{children}</DashboardLayout>;
}
