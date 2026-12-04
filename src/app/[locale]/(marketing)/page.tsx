import { HomePage } from "@/features/marketing";
import { resolvePageLocale } from "@/i18n/page";

export default async function Page({ params }: PageProps<"/[locale]">) {
  await resolvePageLocale(params);
  return <HomePage />;
}
