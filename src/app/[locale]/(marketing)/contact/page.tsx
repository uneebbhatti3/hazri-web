import { ContactPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  return buildMetadata(params, "/contact", "contact");
}

export default async function Page({ params }: PageProps<"/[locale]/contact">) {
  await resolvePageLocale(params);
  return <ContactPage />;
}
