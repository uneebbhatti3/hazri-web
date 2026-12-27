import { Users } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { getWorkload } from "@/lib/mock/timetable";

import { simulate } from "../../lib/simulate";
import { parseParams, type Params } from "../../lib/params";

import { WorkloadChart } from "./workload-chart";

/** Periods a week for each teacher, with the minimum and maximum, loaded for the chart. */
export async function Workload({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const forced = await simulate("workload");
  const { all } = parseParams(await searchParams);
  const [data, t] = await Promise.all([
    getWorkload(all),
    getTranslations("Timetable.workload"),
  ]);
  if (forced || data.total === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={Users}
      />
    );
  }
  return <WorkloadChart {...data} showingAll={all} />;
}
