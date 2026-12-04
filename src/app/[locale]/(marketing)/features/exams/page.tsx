import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/exams">) {
  return buildMetadata(params, "/features/exams", "exams");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/exams">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="exams" />;
}
