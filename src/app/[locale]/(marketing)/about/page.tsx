import { AboutPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/about">) {
  return buildMetadata(params, "/about", "about");
}

export default async function Page({ params }: PageProps<"/[locale]/about">) {
  await resolvePageLocale(params);
  return <AboutPage />;
}
