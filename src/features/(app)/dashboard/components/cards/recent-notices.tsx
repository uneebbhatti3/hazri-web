import { Megaphone } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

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
import { ViewAll } from "../view-all";

/** The latest notices, with who they went to and when. */
export async function RecentNotices() {
  const forced = await simulate("notices");
  const [notices, t, format] = await Promise.all([
    getNotices(),
    getTranslations("Dashboard.notices"),
    getFormatter(),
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
              <p className="text-sm font-medium">{n.title}</p>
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
