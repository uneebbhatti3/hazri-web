import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { Tick } from "@/components/shared/tick";
import { PageContainer, Section, StatusChip } from "@/features/marketing";
import { routing } from "@/i18n/routing";

// Phase 1 shell. The home page sections arrive in Phase 2.
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Home");

  return (
    <Section>
      <PageContainer width="wide" className="flex flex-col items-start gap-6">
        <Tick animate className="text-primary size-12" />
        <h1 className="display-heading max-w-3xl">{t("title")}</h1>
        <p className="text-lead text-muted-foreground max-w-xl">{t("lead")}</p>
        <StatusChip phase="building" />
      </PageContainer>
    </Section>
  );
}
