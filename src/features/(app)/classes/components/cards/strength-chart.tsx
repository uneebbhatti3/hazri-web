import { School } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { getStrengthByClass } from "@/lib/mock/classes";

import { StrengthChartView } from "./strength-chart-view";
import { scope } from "./scope";

/** Loads students and seats per class and hands them to the client chart. */
export async function StrengthChart() {
  const [classes, t] = await Promise.all([
    getStrengthByClass(scope),
    getTranslations("Classes.chart"),
  ]);
  if (classes.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={School}
      />
    );
  }
  return <StrengthChartView classes={classes} />;
}
