import { FeatureDetailPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/features/timetable">) {
  return buildMetadata(params, "/features/timetable", "timetable");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features/timetable">) {
  await resolvePageLocale(params);
  return <FeatureDetailPage id="timetable" />;
}
