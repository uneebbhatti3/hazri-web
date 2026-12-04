import { StyleguidePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/styleguide">) {
  return buildMetadata(params, "/styleguide", "styleguide", { index: false });
}

export default async function Page({
  params,
}: PageProps<"/[locale]/styleguide">) {
  await resolvePageLocale(params);
  return <StyleguidePage />;
}
