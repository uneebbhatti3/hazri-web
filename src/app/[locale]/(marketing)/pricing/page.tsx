import { notFound } from "next/navigation";

import { siteFlags } from "@/config/site";
import { PricingPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/pricing">) {
  return buildMetadata(params, "/pricing", "pricing", {
    index: siteFlags.pricingPublished,
  });
}

export default async function Page({ params }: PageProps<"/[locale]/pricing">) {
  await resolvePageLocale(params);
  if (!siteFlags.pricingPublished) notFound();
  return <PricingPage />;
}
