import { HomePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]">) {
  return buildMetadata(params, "/", null);
}

export default async function Page({ params }: PageProps<"/[locale]">) {
  await resolvePageLocale(params);
  return <HomePage />;
}
