import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";

import { FaqSection } from "../page/faq-section";

export const FAQ_IDS = [
  "separate",
  "urdu",
  "phones",
  "parents",
  "import",
  "training",
  "cost",
] as const;

export function HomeFaq() {
  const t = useTranslations("Home.faq");
  const values = { name: siteConfig.name, email: siteConfig.contact.hello };
  const items = FAQ_IDS.map((id) => ({
    id,
    question: t(`items.${id}.q`, values),
    answer: t(`items.${id}.a`, values),
  }));
  return <FaqSection title={t("title")} lead={t("lead")} items={items} />;
}
