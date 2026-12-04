import { useTranslations } from "next-intl";

import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

// Headings only. TODO(owner): legal text, written and reviewed by a lawyer.
const SECTIONS = {
  privacy: [
    "who",
    "collect",
    "children",
    "use",
    "sharing",
    "location",
    "retention",
    "rights",
    "contact",
  ],
  terms: [
    "service",
    "accounts",
    "responsibilities",
    "data",
    "fees",
    "availability",
    "ending",
    "law",
    "contact",
  ],
} as const;

function LegalShell({ document }: { document: keyof typeof SECTIONS }) {
  const t = useTranslations("Legal");

  return (
    <>
      <PageIntro title={t(`${document}.title`)} lead={t("lead")}>
        <p className="border-warning border-s-4 ps-4 font-semibold">
          {t("draft")}
        </p>
      </PageIntro>
      <Section surface="sheet">
        <PageContainer width="reading">
          <h2 className="mb-4 text-2xl font-semibold">{t("contents")}</h2>
          <ol className="border-t">
            {SECTIONS[document].map((id, index) => (
              <li key={id} className="flex gap-4 border-b py-4">
                <span className="text-muted-foreground w-8 tabular-nums">
                  {index + 1}
                </span>
                {t(`headings.${id}`)}
              </li>
            ))}
          </ol>
        </PageContainer>
      </Section>
    </>
  );
}

export function PrivacyPage() {
  return <LegalShell document="privacy" />;
}

export function TermsPage() {
  return <LegalShell document="terms" />;
}
