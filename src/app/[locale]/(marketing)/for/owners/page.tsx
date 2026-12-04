import { RolePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/for/owners">) {
  return buildMetadata(params, "/for/owners", "owners");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/for/owners">) {
  await resolvePageLocale(params);
  return <RolePage id="owners" />;
}
