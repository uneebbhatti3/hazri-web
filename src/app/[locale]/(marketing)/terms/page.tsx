import { notFound } from "next/navigation";

import { siteFlags } from "@/config/site";
import { TermsPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/terms">) {
  return buildMetadata(params, "/terms", "terms", {
    index: siteFlags.legalPublished,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/terms">) {
  await resolvePageLocale(params);
  if (!siteFlags.legalPublished) notFound();
  return <TermsPage />;
}
