import { PrivacyPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  return buildMetadata(params, "/privacy", "privacy");
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  await resolvePageLocale(params);
  return <PrivacyPage />;
}
