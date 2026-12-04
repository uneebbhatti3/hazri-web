import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/fees">) {
  return buildMetadata(params, "/features/fees", "fees");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/fees">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="fees" />;
}
