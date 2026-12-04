import { BadgeCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

import { RECEIPT } from "../../fixtures/product";

import { useMoney } from "./use-money";

/** A printed fee receipt with a perforated bottom edge. */
export function FeeReceipt({ className }: { className?: string }) {
  const t = useTranslations("Product");
  const money = useMoney();
  const total = RECEIPT.lines.reduce((sum, line) => sum + line.rupees, 0);

  const details = [
    {
      term: t("receipt.number"),
      value: <bdi dir="ltr">{t("receipt.numberValue")}</bdi>,
    },
    { term: t("receipt.student"), value: t("people.zara") },
    {
      term: t("receipt.class"),
      value: <bdi dir="ltr">{RECEIPT.className}</bdi>,
    },
    { term: t("receipt.month"), value: t("receipt.monthValue") },
  ];

  return (
    <div
      role="group"
      aria-label={t("receipt.label")}
      className={cn(
        "bg-background text-foreground shadow-float relative w-full max-w-xs rounded-t-xl border border-b-0 text-start text-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-dashed p-5">
        <div>
          <Logo className="text-lg" />
          <p className="text-muted-foreground mt-1 text-xs">{t("school")}</p>
        </div>
        <span className="text-success ring-success/30 bg-success/10 inline-flex -rotate-6 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold tracking-wide uppercase ring-1 rtl:rotate-6">
          <BadgeCheck aria-hidden="true" className="size-3.5" />
          {t("receipt.paid")}
        </span>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <p className="font-semibold">{t("receipt.title")}</p>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
          {details.map(({ term, value }) => (
            <div key={term}>
              <dt className="text-muted-foreground text-xs">{term}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="bg-muted flex flex-col gap-2 rounded-lg p-3">
          {RECEIPT.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span>{t(`receipt.lines.${line.id}`)}</span>
              <span
                className={cn(
                  "tabular-nums",
                  line.rupees < 0 && "text-success",
                )}
              >
                <bdi dir="ltr">{money(line.rupees)}</bdi>
              </span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-3 border-t pt-3">
          <span className="font-semibold">{t("receipt.total")}</span>
          <span className="text-xl font-semibold tabular-nums">
            <bdi dir="ltr">{money(total)}</bdi>
          </span>
        </p>
        <p className="text-muted-foreground text-xs">
          {t("receipt.method")} · {t("receipt.date")}
          <br />
          {t("receipt.receivedBy")}
        </p>
      </div>
      {/* Perforated edge. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-2 h-2 bg-[radial-gradient(circle_at_6px_0,var(--background)_6px,transparent_6.5px)] bg-size-[12px_8px] bg-repeat-x"
      />
    </div>
  );
}
