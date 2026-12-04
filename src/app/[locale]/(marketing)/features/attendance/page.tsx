import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/attendance">) {
  return buildMetadata(params, "/features/attendance", "attendance");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/attendance">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="attendance" />;
}
