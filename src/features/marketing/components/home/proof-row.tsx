import { useTranslations } from "next-intl";

import { Container } from "../kit/container";

const ITEMS = ["languages", "roles", "tap", "shared"] as const;

/** Product facts as blue stat badges (HubTub style). */
export function ProofRow() {
  const t = useTranslations("Home.proof");

  return (
    <section aria-label={t("label")} className="border-b py-8">
      <Container>
        <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map((key) => (
            <li
              key={key}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm lg:border-s lg:ps-6 lg:first:border-s-0 lg:first:ps-0"
            >
              <span className="bg-primary text-primary-foreground rounded-md px-2 py-0.5 font-semibold whitespace-nowrap">
                {t(`items.${key}.value`)}
              </span>
              <span className="text-muted-foreground">
                {t(`items.${key}.text`)}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
