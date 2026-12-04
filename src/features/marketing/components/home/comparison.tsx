import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import { Container } from "../kit/container";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";

const ROWS = [
  "oneTap",
  "parents",
  "ledger",
  "receipts",
  "reports",
  "urdu",
  "separate",
  "roles",
] as const;

/** Paper and Excel against Hazri, with the Hazri column in solid blue (Fondo). */
export function Comparison() {
  const t = useTranslations("Home.compare");

  return (
    <section aria-labelledby="compare-title" className="py-20 sm:py-28">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="compare-title"
          align="center"
          eyebrow={t("eyebrow")}
          title={t.rich("title", twoTone)}
        />
        <Reveal className="card-surface mx-auto w-full max-w-4xl overflow-hidden p-2 sm:p-5">
          <table className="w-full border-separate border-spacing-0 text-sm sm:text-base">
            <caption className="sr-only">{t("caption")}</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="text-muted-foreground px-2 py-4 text-start font-medium sm:px-4"
                >
                  {t("feature")}
                </th>
                <th
                  scope="col"
                  className="text-muted-foreground w-20 px-2 py-4 text-center font-medium sm:w-36 sm:px-4"
                >
                  {t("paper")}
                </th>
                <th
                  scope="col"
                  className="bg-primary text-primary-foreground w-36 rounded-t-xl px-4 py-4 text-center text-lg font-semibold"
                >
                  {siteConfig.name}
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row, index) => {
                const last = index === ROWS.length - 1;
                return (
                  <tr key={row}>
                    <th
                      scope="row"
                      className={cn(
                        "px-2 py-3.5 text-start font-medium sm:px-4",
                        !last && "border-b",
                      )}
                    >
                      {t(`rows.${row}`)}
                    </th>
                    <td
                      className={cn(
                        "px-2 py-3.5 text-center sm:px-4",
                        !last && "border-b",
                      )}
                    >
                      <span className="bg-danger/10 text-danger inline-flex size-7 items-center justify-center rounded-full">
                        <X aria-hidden="true" className="size-4" />
                        <span className="sr-only">{t("no")}</span>
                      </span>
                    </td>
                    <td
                      className={cn(
                        "bg-primary px-2 py-3.5 text-center sm:px-4",
                        last ? "rounded-b-xl" : "border-b border-white/15",
                      )}
                    >
                      <span className="bg-background text-primary inline-flex size-7 items-center justify-center rounded-full">
                        <Check
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={3}
                        />
                        <span className="sr-only">{t("yes")}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Reveal>
      </Container>
    </section>
  );
}
