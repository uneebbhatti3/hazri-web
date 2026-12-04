import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const AUDIENCES = ["school", "class", "section"] as const;

/** Writing a notice: pick who gets it, write it, send. */
export function NoticeComposer({ className }: { className?: string }) {
  const t = useTranslations("Product.composer");

  return (
    <div
      className={cn(
        "bg-background text-foreground shadow-float flex w-full flex-col gap-4 rounded-xl border p-5 text-start",
        className,
      )}
    >
      <p className="text-sm font-semibold">{t("title")}</p>
      <div>
        <p className="text-muted-foreground mb-2 text-xs">{t("to")}</p>
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((id) => (
            <span
              key={id}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium",
                id === "class"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {t(`audiences.${id}`)}
            </span>
          ))}
        </div>
      </div>
      <div className="rounded-lg border p-3">
        <p className="text-sm font-semibold">{t("subject")}</p>
        <p className="text-muted-foreground mt-1 text-sm">{t("body")}</p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-xs">{t("reach")}</span>
        <span className="bg-primary text-primary-foreground shadow-glow inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold">
          <Send aria-hidden="true" className="size-3.5 rtl:-scale-x-100" />
          {t("send")}
        </span>
      </div>
    </div>
  );
}
