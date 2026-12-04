import { notFound } from "next/navigation";

import { siteFlags } from "@/config/site";
import { PrivacyPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  return buildMetadata(params, "/privacy", "privacy", {
    index: siteFlags.legalPublished,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/privacy">) {
  await resolvePageLocale(params);
  if (!siteFlags.legalPublished) notFound();
  return <PrivacyPage />;
}
