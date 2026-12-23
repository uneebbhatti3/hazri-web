import { CircleCheck, TriangleAlert } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getAttention, refLabel } from "@/lib/mock/notices";

import { noticesHref } from "../../lib/params";

/** What needs a decision today. Each line opens the notice it is about. */
export async function Attention() {
  const [items, t, f] = await Promise.all([
    getAttention(),
    getTranslations("Notices.attention"),
    getFormatter(),
  ]);
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {items.length === 0 ? (
            <CircleCheck aria-hidden="true" className="text-success size-4" />
          ) : (
            <TriangleAlert aria-hidden="true" className="text-warning size-4" />
          )}
          {t("title")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        ) : (
          <ul className="grid gap-1">
            {items.map((i) => (
              <li key={`${i.kind}-${i.id}`}>
                <Link
                  href={noticesHref({ notice: i.id })}
                  className="hover:bg-muted focus-visible:ring-ring flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                >
                  <span>
                    {i.kind === "underRead"
                      ? t("underRead", {
                          ref: refLabel(i.ref),
                          rate: f.number(i.rate, {
                            style: "percent",
                            maximumFractionDigits: 0,
                          }),
                        })
                      : i.kind === "soon"
                        ? t("soon", {
                            ref: refLabel(i.ref),
                            time: f.dateTime(new Date(i.publishAt), {
                              day: "numeric",
                              month: "short",
                              hour: "numeric",
                              minute: "2-digit",
                              timeZone: "Asia/Karachi",
                            }),
                          })
                        : t("staleDraft", { days: i.days })}
                  </span>
                  <span className="text-primary shrink-0 font-medium">
                    {t(i.kind === "staleDraft" ? "reviewDraft" : "open")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
