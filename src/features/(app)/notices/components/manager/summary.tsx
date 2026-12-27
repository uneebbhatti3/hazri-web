import { CalendarClock, FilePen, Megaphone, MailOpen } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { cache } from "react";

import { getSummary } from "@/lib/mock/notices";

import { noticesHref } from "../../lib/params";
import { Part } from "../part";
import { SummaryCardSkeleton } from "../skeleton/skeletons";
import { Stat } from "../stat-card";

// The four cards share one read per request, each in its own Suspense boundary.
const summary = cache(getSummary);

async function Card({
  kind,
}: {
  kind: "published" | "scheduled" | "drafts" | "readRate";
}) {
  const [s, t, f] = await Promise.all([
    summary(),
    getTranslations("Notices.summary"),
    getFormatter(),
  ]);
  const cards = {
    published: {
      icon: Megaphone,
      value: f.number(s.publishedThisMonth),
      href: noticesHref({ status: "published" }) + "#list",
    },
    scheduled: {
      icon: CalendarClock,
      value: f.number(s.scheduled),
      href: noticesHref({ status: "scheduled" }) + "#list",
    },
    drafts: {
      icon: FilePen,
      value: f.number(s.drafts),
      href: noticesHref({ status: "draft" }) + "#list",
    },
    readRate: {
      icon: MailOpen,
      value:
        s.readRate === null
          ? "—"
          : f.number(s.readRate, {
              style: "percent",
              maximumFractionDigits: 0,
            }),
      href: noticesHref({ sort: "read", dir: "asc" }) + "#list",
    },
  } as const;
  const c = cards[kind];
  return (
    <Stat
      icon={c.icon}
      label={t(kind)}
      value={c.value}
      detail={t(`${kind}Detail`)}
      href={c.href}
    />
  );
}

export function Summary() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {(["published", "scheduled", "drafts", "readRate"] as const).map((k) => (
        <Part key={k} fallback={<SummaryCardSkeleton />}>
          <Card kind={k} />
        </Part>
      ))}
    </div>
  );
}
