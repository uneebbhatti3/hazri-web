import { SecurityPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/security">) {
  return buildMetadata(params, "/security", "security");
}

export default async function Page({
  params,
}: PageProps<"/[locale]/security">) {
  await resolvePageLocale(params);
  return <SecurityPage />;
}
