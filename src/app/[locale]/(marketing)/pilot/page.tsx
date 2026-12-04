import { PilotPage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata({ params }: PageProps<"/[locale]/pilot">) {
  return buildMetadata(params, "/pilot", "pilot");
}

export default async function Page({ params }: PageProps<"/[locale]/pilot">) {
  await resolvePageLocale(params);
  return <PilotPage />;
}
