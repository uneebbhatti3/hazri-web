import { useTranslations } from "next-intl";

import { Reveal } from "@/components/motion/reveal";

import { Container } from "../kit/container";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { ButtonLink } from "../links";

import { CalculatorForm } from "./calculator-form";

const FIELD_KEYS = ["classes", "students", "minutes", "days"] as const;

/** Time-saved calculator. Labels are resolved here; the form is the client leaf. */
export function Calculator() {
  const t = useTranslations("Home.calc");
  const fields = Object.fromEntries(
    FIELD_KEYS.map((key) => [key, t(`fields.${key}`)]),
  ) as Record<(typeof FIELD_KEYS)[number], string>;

  return (
    <section aria-labelledby="calc-title" className="bg-muted py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="calc-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
          lead={t("lead")}
        />
        <Reveal className="bg-primary-soft/60 border-sky-2 mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-2xl border p-3">
          <CalculatorForm
            labels={{
              title: t("label"),
              fields,
              decrease: t("decrease"),
              increase: t("increase"),
              resultLabel: t("resultLabel"),
              hours: t("hours"),
              resultText: t.raw("resultText") as string,
              perClass: t.raw("perClass") as string,
              how: t("how"),
              howText: t("howText"),
            }}
          />
          <div className="bg-background flex flex-col items-start justify-between gap-4 rounded-xl border p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold">{t("bar")}</p>
              <p className="text-muted-foreground text-sm">{t("barText")}</p>
            </div>
            <ButtonLink href="/contact" arrow>
              {t("demo")}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
