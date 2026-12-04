import { useTranslations } from "next-intl";

import { ButtonLink } from "./links";
import { PageContainer } from "./page-container";

/** The closing invitation used at the foot of most pages. */
export function ClosingInvite() {
  const t = useTranslations("Closing");

  return (
    <section className="bg-foreground text-paper py-16 sm:py-24">
      <PageContainer className="reveal flex flex-col items-start gap-6">
        <h2 className="title-heading max-w-3xl">{t("title")}</h2>
        <p className="text-lead max-w-xl">{t("body")}</p>
        <ButtonLink
          href="/pilot"
          className="bg-paper text-foreground hover:bg-paper/90 focus-visible:outline-highlight"
        >
          {t("cta")}
        </ButtonLink>
      </PageContainer>
    </section>
  );
}
