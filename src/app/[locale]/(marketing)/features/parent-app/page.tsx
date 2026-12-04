import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/parent-app">) {
  return buildMetadata(params, "/features/parent-app", "parentApp");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/parent-app">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="parentApp" />;
}
