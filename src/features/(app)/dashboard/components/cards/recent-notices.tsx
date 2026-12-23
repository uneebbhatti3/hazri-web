import { Megaphone } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { CardEmpty } from "@/components/(app)/card-empty";

import { getNotices } from "../../data/queries";
import { simulate } from "../../data/simulate";
import { Link } from "@/i18n/navigation";
import { pick } from "@/lib/mock/notices-shared";

import { ViewAll } from "../view-all";

/** The latest notices, with who they went to and when. */
export async function RecentNotices() {
  const forced = await simulate("notices");
  const [notices, t, format, locale] = await Promise.all([
    getNotices(),
    getTranslations("Dashboard.notices"),
    getFormatter(),
    getLocale(),
  ]);

  if (forced || notices.length === 0) {
    return (
      <CardEmpty
        title={t("title")}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
        icon={Megaphone}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
        <CardAction>
          <ViewAll href="/notices" permission="notices.view" />
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="divide-border grid divide-y">
          {notices.map((n) => (
            <li key={n.id} className="grid gap-1 py-3 first:pt-0 last:pb-0">
              <Link
                href={`/notices?notice=${n.id}`}
                className="focus-visible:ring-ring rounded-sm text-sm font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
              >
                {pick(n.title, locale).text}
              </Link>
              <p className="text-muted-foreground text-xs">
                {t(`audience.${n.audience}`)} ·{" "}
                <time dateTime={n.sentOn}>
                  {format.dateTime(new Date(`${n.sentOn}T12:00:00Z`), {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC",
                  })}
                </time>
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
