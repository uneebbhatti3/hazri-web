import { PrincipalsPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/for/principals">) {
  return buildMetadata(params, "/for/principals", "principals");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/for/principals">) {
  await resolvePageLocale(params);
  return <PrincipalsPage />;
}
