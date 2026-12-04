import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/students">) {
  return buildMetadata(params, "/features/students", "students");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/students">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="students" />;
}
