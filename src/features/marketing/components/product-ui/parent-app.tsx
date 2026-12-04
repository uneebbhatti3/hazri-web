import {
  Bell,
  BookOpenCheck,
  CalendarCheck,
  Home,
  Megaphone,
  Receipt,
  Wallet,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Tick } from "@/components/shared/tick";
import { cn } from "@/lib/utils";

import { NOTICE_IDS, PARENT } from "../../fixtures/product";

import { Avatar } from "./avatar";
import { useMoney } from "./use-money";

const TABS = [
  { key: "home", icon: Home },
  { key: "attendance", icon: CalendarCheck },
  { key: "fees", icon: Wallet },
  { key: "results", icon: BookOpenCheck },
] as const;

/** Monthly attendance as a ring. */
function Ring({ value, total }: { value: number; total: number }) {
  const r = 22;
  const length = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" viewBox="0 0 56 56" className="size-14 -rotate-90">
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        strokeWidth="6"
        className="stroke-primary-soft"
      />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - value / total)}
        className="stroke-primary"
      />
    </svg>
  );
}

/** The parent app home screen, sized for a phone frame. */
export function ParentApp({ className }: { className?: string }) {
  const t = useTranslations("Product");
  const money = useMoney();
  const { present, total } = PARENT.month;

  return (
    <div
      role="group"
      aria-label={t("parent.label")}
      className={cn(
        "bg-muted flex h-full flex-col text-start text-[0.8125rem]",
        className,
      )}
    >
      <div className="bg-primary text-primary-foreground rounded-b-3xl px-4 pt-10 pb-5">
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/85">{t("parent.hello")}</p>
          <Bell aria-hidden="true" className="size-4" />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Avatar
            name={t("people.zara")}
            className="text-primary size-11 bg-white text-base"
          />
          <div className="leading-tight">
            <p className="text-base font-semibold">{t("people.zara")}</p>
            <p className="text-xs text-white/85">{t("parent.classRoll")}</p>
          </div>
        </div>
      </div>

      <div className="-mt-3 flex flex-1 flex-col gap-2.5 overflow-hidden px-3">
        <div className="bg-background flex items-center gap-3 rounded-2xl p-3 shadow-sm">
          <span className="bg-success/10 text-success flex size-9 items-center justify-center rounded-xl">
            <Tick className="size-5" />
          </span>
          <div className="me-auto leading-tight">
            <p className="text-muted-foreground text-xs">{t("parent.today")}</p>
            <p className="font-semibold">{t("parent.present")}</p>
          </div>
          <p className="text-muted-foreground text-xs">
            {t("parent.presentAt")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-background flex flex-col items-center gap-1 rounded-2xl p-3 text-center shadow-sm">
            <div className="relative">
              <Ring value={present} total={total} />
              <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold tabular-nums">
                {t("percent", { value: Math.round((present / total) * 100) })}
              </span>
            </div>
            <p className="text-muted-foreground text-xs">{t("parent.month")}</p>
            <p className="text-xs font-medium">
              {t("parent.monthDays", PARENT.month)}
            </p>
          </div>
          <div className="bg-background flex flex-col gap-1 rounded-2xl p-3 shadow-sm">
            <Wallet aria-hidden="true" className="text-primary size-4" />
            <p className="text-muted-foreground text-xs">{t("parent.dues")}</p>
            <p className="text-base font-semibold tabular-nums">
              <bdi dir="ltr">{money(PARENT.dueRupees)}</bdi>
            </p>
            <p className="text-warning text-xs font-medium">
              {t("parent.dueDate")}
            </p>
            <p className="text-muted-foreground text-[0.6875rem] leading-snug">
              {t("parent.payAtSchool")}
            </p>
          </div>
        </div>

        <div className="bg-background rounded-2xl p-3 shadow-sm">
          <p className="mb-1.5 font-semibold">{t("parent.receipts")}</p>
          <ul className="flex flex-col gap-1.5">
            {PARENT.receipts.map((receipt) => (
              <li key={receipt.month} className="flex items-center gap-2">
                <Receipt aria-hidden="true" className="text-success size-3.5" />
                <span className="me-auto text-xs">
                  {t("parent.receiptLine", {
                    month: t(`parent.months.${receipt.month}`),
                  })}
                </span>
                <span className="text-xs font-medium tabular-nums">
                  <bdi dir="ltr">{money(receipt.rupees)}</bdi>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-background rounded-2xl p-3 shadow-sm">
          <p className="mb-1.5 font-semibold">{t("parent.notices")}</p>
          <p className="flex items-start gap-2 text-xs leading-snug">
            <Megaphone
              aria-hidden="true"
              className="text-primary mt-0.5 size-3.5 shrink-0"
            />
            {t(`notices.${NOTICE_IDS[0]}.title`)}
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="bg-background mt-2 grid grid-cols-4 border-t px-2 py-2"
      >
        {TABS.map(({ key, icon: Icon }, index) => (
          <span
            key={key}
            className={cn(
              "flex flex-col items-center gap-0.5 text-[0.625rem]",
              index === 0
                ? "text-primary font-semibold"
                : "text-muted-foreground",
            )}
          >
            <Icon className="size-4" />
            {t(`parent.tabs.${key}`)}
          </span>
        ))}
      </div>
    </div>
  );
}
