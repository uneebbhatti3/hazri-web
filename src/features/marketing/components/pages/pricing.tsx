import { useFormatter, useTranslations } from "next-intl";

import { pricing } from "@/config/pricing";

import { ClosingInvite } from "../closing-invite";
import { PageContainer } from "../page-container";
import { PageIntro } from "../page-intro";
import { Section } from "../section";

/** Plans are lines in a rate sheet, not a row of matching cards. */
export function PricingPage() {
  const t = useTranslations("Pricing");
  const ledger = useTranslations("Ledger");
  const format = useFormatter();

  return (
    <>
      <PageIntro title={t("title")} lead={t("lead")} />
      <Section surface="sheet">
        <PageContainer width="reading">
          <dl className="border-t">
            {pricing.map((plan) => (
              <div
                key={plan.id}
                className="grid gap-2 border-b py-6 sm:grid-cols-[1fr_auto]"
              >
                <dt className="text-xl font-semibold">
                  {t(`plans.${plan.id}.name`)}
                </dt>
                <dd className="text-xl">
                  {plan.monthlyRupees === null
                    ? t("onRequest")
                    : ledger("money", {
                        amount: format.number(plan.monthlyRupees),
                      })}
                </dd>
                <dd className="text-muted-foreground sm:col-span-2">
                  {t(`plans.${plan.id}.body`)}
                </dd>
              </div>
            ))}
          </dl>
        </PageContainer>
      </Section>
      <ClosingInvite />
    </>
  );
}
