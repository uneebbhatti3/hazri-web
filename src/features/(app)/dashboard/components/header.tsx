import { ArrowRight, Bell, BellOff, CalendarRange } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";

import { getNotifications, getTerm } from "../data/queries";
import { simulate } from "../data/simulate";

/** Academic year and term, for the top bar. */
export async function AcademicTerm() {
  const [{ year, term }, t, format] = await Promise.all([
    getTerm(),
    getTranslations("Dashboard.header"),
    getFormatter(),
  ]);
  return (
    <Badge
      variant="outline"
      className="text-muted-foreground hidden sm:inline-flex"
    >
      <CalendarRange aria-hidden="true" className="size-3.5" />
      {t("term", { year, term: format.number(term) })}
    </Badge>
  );
}

const RECENT = 5;

/** Bell with the unread count. Opens the most recent notifications. */
export async function NotificationsBell() {
  const forced = await simulate("notifications");
  const [loaded, t, td, format] = await Promise.all([
    getNotifications(),
    getTranslations("Dashboard.header"),
    getTranslations("Dashboard"),
    getFormatter(),
  ]);
  const all = forced ? [] : loaded;
  const count = all.length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("notifications", { count })}
            className="relative rounded-md"
          />
        }
      >
        <Bell aria-hidden="true" />
        {count > 0 && (
          <Badge
            aria-hidden="true"
            className="bg-danger absolute -inset-e-1 -top-1 h-4 min-w-4 justify-center px-1 text-[10px] tabular-nums"
          >
            {format.number(count)}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 gap-0 p-0">
        <PopoverTitle className="border-b px-4 py-3">
          {t("notificationsTitle")}
        </PopoverTitle>
        {count === 0 ? (
          <Empty className="p-8">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BellOff aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-base">{t("emptyTitle")}</EmptyTitle>
              <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="divide-border max-h-96 divide-y overflow-y-auto">
            {all.slice(0, RECENT).map((n) => (
              <li key={n.id}>
                <Link
                  href={n.href}
                  className="hover:bg-muted focus-visible:ring-ring grid gap-0.5 px-4 py-3 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                >
                  <span className="text-sm font-medium">{n.title}</span>
                  <time
                    dateTime={n.at}
                    className="text-muted-foreground text-xs"
                  >
                    {format.dateTime(new Date(n.at), {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "Asia/Karachi",
                    })}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {can("notices.view") && (
          <Link
            href="/dashboard/notices"
            className="text-primary hover:bg-muted focus-visible:ring-ring flex items-center justify-center gap-1 border-t px-4 py-3 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
          >
            {td("viewAll")}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 rtl:rotate-180"
            />
          </Link>
        )}
      </PopoverContent>
    </Popover>
  );
}
