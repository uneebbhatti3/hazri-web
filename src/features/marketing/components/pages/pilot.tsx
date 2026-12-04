import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";
import { PilotForm } from "@/features/leads";

import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";
import { TickList } from "../tick-list";

export function PilotPage() {
  const t = useTranslations("Pilot");
  const { hello, whatsapp } = siteConfig.contact;

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="sheet">
        <PageContainer className="grid gap-12 lg:grid-cols-[2fr_3fr]">
          <div className="flex flex-col gap-8">
            {/* TODO(owner): confirm who qualifies and the pilot terms. */}
            <div>
              <h2 className="mb-4 text-2xl font-semibold">{t("whoTitle")}</h2>
              <TickList
                items={[t("who.size"), t("who.place"), t("who.person")]}
              />
            </div>
            <div>
              <h2 className="mb-4 text-2xl font-semibold">{t("askTitle")}</h2>
              <TickList items={[t("ask.use"), t("ask.tell"), t("ask.show")]} />
            </div>
            <div className="bg-background rounded-lg border p-5">
              <h2 className="text-xl font-semibold">{t("contactTitle")}</h2>
              <p className="mt-2">
                {t("emailLabel")}{" "}
                <a
                  href={`mailto:${hello}`}
                  className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                >
                  <bdi dir="ltr">{hello}</bdi>
                </a>
              </p>
              {/* TODO(owner): the WhatsApp number shows once set in site config. */}
              {whatsapp ? (
                <p>
                  {t("whatsappLabel")}{" "}
                  <a
                    href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                    className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
                  >
                    <bdi dir="ltr">{whatsapp}</bdi>
                  </a>
                </p>
              ) : null}
            </div>
          </div>
          <div className="bg-background self-start rounded-lg border p-5 sm:p-8">
            <h2 className="mb-5 text-2xl font-semibold">{t("formTitle")}</h2>
            <PilotForm />
          </div>
        </PageContainer>
      </Section>
    </>
  );
}
