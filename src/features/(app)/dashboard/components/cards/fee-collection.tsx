import { Wallet } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";

import { getFeeCollection } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { ViewAll } from "../view-all";

import { FeeCollectionChart } from "./fee-collection-chart";

/** Loads the fee figures for every academic year and hands them to the client chart. */
export async function FeeCollection() {
  const forced = await simulate("feeCollection");
  const [{ current, years }, t] = await Promise.all([
    getFeeCollection(),
    getTranslations("Dashboard.feeChart"),
  ]);
  const year = years.find((y) => y.id === current);
  if (forced || !year || year.months.every((m) => !m.billedPaisa)) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={Wallet}
      />
    );
  }
  return (
    <FeeCollectionChart
      years={years}
      current={current}
      viewAll={<ViewAll href="/fees/ledger" permission="fees.view" />}
    />
  );
}
