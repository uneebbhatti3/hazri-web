import { useTranslations } from "next-intl";

import { Container } from "../kit/container";
import { PageHero } from "../page/page-hero";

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

/** Reading layout: contents on the side on desktop, a narrow text column. */
function LegalShell({ document }: { document: keyof typeof SECTIONS }) {
  const t = useTranslations("Legal");

  return (
    <>
      <PageHero
        layout="center"
        eyebrow={t("eyebrow")}
        title={t(`${document}.title`)}
        lead={t("lead")}
        className="pb-14 sm:pb-16"
      />
      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[15rem_1fr]">
          <nav
            aria-labelledby="contents-title"
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <h2
              id="contents-title"
              className="text-muted-foreground mb-3 text-sm font-semibold"
            >
              {t("contents")}
            </h2>
            <ol className="flex flex-col gap-1 text-sm">
              {SECTIONS[document].map((id) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="hover:text-primary inline-flex min-h-9 items-center"
                  >
                    {t(`headings.${id}`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="flex max-w-2xl flex-col gap-10">
            {SECTIONS[document].map((id, index) => (
              <h2
                key={id}
                id={id}
                className="scroll-mt-28 text-2xl font-semibold tracking-tight"
              >
                <span className="text-primary me-3 tabular-nums">
                  {index + 1}.
                </span>
                {t(`headings.${id}`)}
              </h2>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return <LegalShell document="privacy" />;
}

export function TermsPage() {
  return <LegalShell document="terms" />;
}
