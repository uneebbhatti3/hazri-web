import { getFormatter, getTranslations } from "next-intl/server";

/** Paisa to whole rupees. Amounts are stored in paisa and shown without decimals. */
const toRupees = (paisa: number) => Math.trunc(paisa / 100);

/** Server-side formatter: paisa in, localized "Rs 1,845,000" out. */
export async function getMoney() {
  const t = await getTranslations("Dashboard");
  const format = await getFormatter();
  return (paisa: number) =>
    t("money", { amount: format.number(toRupees(paisa)) });
}
