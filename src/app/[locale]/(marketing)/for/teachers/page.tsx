import { RolePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/for/teachers">) {
  return buildMetadata(params, "/for/teachers", "teachers");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/for/teachers">) {
  await resolvePageLocale(params);
  return <RolePage id="teachers" />;
}
