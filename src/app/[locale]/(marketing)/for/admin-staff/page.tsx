import { RolePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({
  params,
}: PageProps<"/[locale]/for/admin-staff">) {
  return buildMetadata(params, "/for/admin-staff", "adminStaff");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/for/admin-staff">) {
  await resolvePageLocale(params);
  return <RolePage id="adminStaff" />;
}
