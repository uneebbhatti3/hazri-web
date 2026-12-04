import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/notices">) {
  return buildMetadata(params, "/features/notices", "notices");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/notices">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="notices" />;
}
