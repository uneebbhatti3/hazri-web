import { useFormatter, useTranslations } from "next-intl";

/** Whole rupees to "Rs 4,500". Negative amounts get a real minus sign. */
export function useMoney() {
  const t = useTranslations("Product");
  const format = useFormatter();
  return (rupees: number) =>
    `${rupees < 0 ? "−" : ""}${t("money", { amount: format.number(Math.abs(rupees)) })}`;
}
