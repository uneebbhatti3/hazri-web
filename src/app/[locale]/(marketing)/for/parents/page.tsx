import { ParentsPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/for/parents">) {
  return buildMetadata(params, "/for/parents", "parents");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/for/parents">) {
  await resolvePageLocale(params);
  return <ParentsPage />;
}
