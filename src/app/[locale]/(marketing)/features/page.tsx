import { FeaturesPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/features">) {
  return buildMetadata(params, "/features", "features");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/features">) {
  await resolvePageLocale(params);
  return <FeaturesPage />;
}
