import { ArrowLeftRight, Languages, Type } from "lucide-react";
import { getMessages, getTranslations } from "next-intl/server";

import { Container } from "../kit/container";
import { PhoneFrame } from "../kit/device";
import { IconTile } from "../kit/icon-tile";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";

import { LanguageFlip } from "./language-flip";
import { ParentAppPreview } from "./parent-app-preview";

const FACTS = [
  { key: "rtl", icon: ArrowLeftRight },
  { key: "choice", icon: Languages },
  { key: "names", icon: Type },
] as const;

/** The same parent screen in English and in Urdu. */
export async function UrduShowcase() {
  const [t, common, en, ur] = await Promise.all([
    getTranslations("Home.urdu"),
    getTranslations("Common"),
    getMessages({ locale: "en" }),
    getMessages({ locale: "ur" }),
  ]);

  return (
    <section
      aria-labelledby="urdu-title"
      className="sky-soft overflow-hidden py-20 sm:py-28"
    >
      <Container className="flex flex-col gap-14">
        <SectionHeading
          id="urdu-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
        />
        <LanguageFlip
          label={t("toggleLabel")}
          options={[
            {
              value: "en",
              lang: "en",
              label: common("english"),
              content: (
                <PhoneFrame>
                  <ParentAppPreview
                    locale="en"
                    messages={{ Product: en.Product }}
                  />
                </PhoneFrame>
              ),
            },
            {
              value: "ur",
              lang: "ur",
              label: common("urdu"),
              content: (
                <PhoneFrame>
                  <ParentAppPreview
                    locale="ur"
                    messages={{ Product: ur.Product }}
                  />
                </PhoneFrame>
              ),
            },
          ]}
        />
        <ul className="grid gap-5 md:mt-10 md:grid-cols-3">
          {FACTS.map(({ key, icon }) => (
            <li key={key} className="card-surface flex flex-col gap-3 p-6">
              <IconTile icon={icon} />
              <h3 className="text-lg font-semibold tracking-tight">
                {t(`facts.${key}.title`)}
              </h3>
              <p className="text-muted-foreground">{t(`facts.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
