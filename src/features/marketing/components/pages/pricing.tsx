import { Check, Minus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import {
  planFeatures,
  pricing,
  YEARLY_MONTHS,
  type PlanId,
} from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { Container } from "../kit/container";
import { Sky } from "../kit/sky";
import { Badge } from "../kit/badge";
import { SectionHeading } from "../kit/section-heading";
import { twoTone } from "../kit/two-tone";
import { FaqSection } from "../page/faq-section";
import { PricingPlans } from "../pricing-plans";

const FAQ_KEYS = ["q1", "q2", "q3", "q4"] as const;

/** Toggle, three plans, comparison table and FAQ (Relink pricing). */
export function PricingPage() {
  const t = useTranslations("Pricing");
  const product = useTranslations("Product");
  const format = useFormatter();
  const money = (rupees: number) =>
    product("money", { amount: format.number(rupees) });
  const values = { name: siteConfig.name };

  return (
    <>
      <Sky grid className="overflow-hidden pt-36 pb-20 sm:pt-40 sm:pb-28">
        <Container className="flex flex-col items-center gap-6 text-center">
          <Badge tone="white" dot>
            {t("eyebrow")}
          </Badge>
          <h1 className="display-heading max-w-3xl">
            {t.rich("title", twoTone)}
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">{t("lead")}</p>
          <div className="mt-6 w-full">
            <PricingPlans
              plans={pricing.map((plan) => ({
                id: plan.id,
                name: t(`plans.${plan.id}.name`),
                body: t(`plans.${plan.id}.body`),
                monthly:
                  plan.monthlyRupees === null
                    ? null
                    : money(plan.monthlyRupees),
                yearly:
                  plan.monthlyRupees === null
                    ? null
                    : money(plan.monthlyRupees * YEARLY_MONTHS),
                points: (["p1", "p2", "p3", "p4"] as const).map((key) =>
                  t(`plans.${plan.id}.points.${key}`),
                ),
                highlighted: plan.highlighted ?? false,
              }))}
              labels={{
                monthly: t("monthly"),
                yearly: t("yearly"),
                save: t("save"),
                perMonth: t("perMonth"),
                perYear: t("perYear"),
                custom: t("custom"),
                popular: t("popular"),
                cta: t("cta"),
                period: t("period"),
              }}
            />
          </div>
        </Container>
      </Sky>
      <section aria-labelledby="plans-compare-title" className="py-20 sm:py-28">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            id="plans-compare-title"
            align="center"
            eyebrow={t("compareEyebrow")}
            title={t.rich("compareTitle", twoTone)}
          />
          <div className="card-surface mx-auto w-full max-w-4xl overflow-hidden p-2 sm:p-5">
            <table className="w-full border-separate border-spacing-0 text-sm sm:text-base">
              <caption className="sr-only">{t("compareTitlePlain")}</caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="text-muted-foreground px-2 py-4 text-start font-medium sm:px-4"
                  >
                    {t("feature")}
                  </th>
                  {pricing.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={cn(
                        "w-20 px-2 py-4 text-center font-semibold sm:w-32",
                        plan.highlighted &&
                          "bg-primary text-primary-foreground rounded-t-xl",
                      )}
                    >
                      {t(`plans.${plan.id}.name`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {planFeatures.map((row, index) => {
                  const last = index === planFeatures.length - 1;
                  return (
                    <tr key={row.id}>
                      <th
                        scope="row"
                        className={cn(
                          "px-2 py-3.5 text-start font-medium sm:px-4",
                          !last && "border-b",
                        )}
                      >
                        {t(`features.${row.id}`)}
                      </th>
                      {pricing.map((plan) => {
                        const included = (
                          row.plans as readonly PlanId[]
                        ).includes(plan.id);
                        return (
                          <td
                            key={plan.id}
                            className={cn(
                              "px-2 py-3.5 text-center",
                              plan.highlighted
                                ? cn(
                                    "bg-primary text-primary-foreground",
                                    last && "rounded-b-xl",
                                  )
                                : !last && "border-b",
                            )}
                          >
                            {included ? (
                              <Check
                                role="img"
                                aria-label={t("included")}
                                className={cn(
                                  "mx-auto size-5",
                                  plan.highlighted
                                    ? "text-white"
                                    : "text-primary",
                                )}
                              />
                            ) : (
                              <Minus
                                role="img"
                                aria-label={t("notIncluded")}
                                className="text-muted-foreground mx-auto size-5"
                              />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Container>
      </section>
      <FaqSection
        title={t("faqTitle")}
        lead={t("faqLead")}
        items={FAQ_KEYS.map((key) => ({
          id: key,
          question: t(`faq.${key}.q`, values),
          answer: t(`faq.${key}.a`, values),
        }))}
      />
    </>
  );
}
