import { Clock, UserMinus, UserX, Users, type LucideIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getTodaySummary } from "@/lib/mock/timetable";

import { formatTime } from "../../lib/format";
import { simulate } from "../../lib/simulate";
import { timetableHref } from "../../lib/params";

function Stat({
  icon: Icon,
  label,
  value,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  href?: string;
}) {
  const body = (
    <Card
      size="sm"
      className="hover:ring-primary/40 h-full gap-1 px-4 transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground text-sm">{label}</p>
        <span
          aria-hidden="true"
          className="bg-primary-soft text-primary flex size-8 shrink-0 items-center justify-center rounded-lg"
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </Card>
  );
  if (!href) return body;
  return (
    <Link
      href={href}
      className="focus-visible:ring-ring block h-full rounded-xl focus-visible:ring-2 focus-visible:outline-none"
    >
      {body}
    </Link>
  );
}

/** Four numbers that say whether the school is running properly right now. */
export async function TodayStrip() {
  await simulate("strip");
  const [s, t, format] = await Promise.all([
    getTodaySummary(),
    getTranslations("Timetable.strip"),
    getFormatter(),
  ]);
  const n = (v: number) => format.number(v);
  const time = (v: string) => formatTime(format, v);

  const session = (() => {
    switch (s.phase) {
      case "lesson":
        return {
          value: t("period", { n: n(s.current!.number) }),
          detail: `${time(s.current!.start)}–${time(s.current!.end)} · ${t("sections", { count: s.sectionsInSession })}`,
        };
      case "break":
        return {
          value: t("break"),
          detail: s.next
            ? t("next", { n: n(s.next.number), time: time(s.next.start) })
            : "",
        };
      case "before":
        return {
          value: t("beforeSchool"),
          detail: s.next
            ? t("next", { n: n(s.next.number), time: time(s.next.start) })
            : "",
        };
      case "ended":
        return { value: t("ended"), detail: "" };
      default:
        return { value: t("noClasses"), detail: "" };
    }
  })();

  return (
    <section
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Stat
        icon={Clock}
        label={t("inSession")}
        value={session.value}
        detail={session.detail}
      />
      <Stat
        icon={UserMinus}
        label={t("away")}
        value={n(s.absent + s.leave)}
        detail={t("awayDetail", { absent: n(s.absent), leave: n(s.leave) })}
      />
      <Stat
        icon={UserX}
        label={t("uncovered")}
        value={n(s.uncovered)}
        detail={t("uncoveredDetail")}
        href={timetableHref({ uncovered: "1" }) + "#coverage"}
      />
      <Stat
        icon={Users}
        label={t("free")}
        value={n(s.freeTeachers)}
        detail={t("freeDetail")}
      />
    </section>
  );
}
