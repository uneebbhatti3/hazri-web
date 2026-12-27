"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Copy, Download, MessageCircle, Phone } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  pick,
  refLabel,
  type Detail,
  type Locale,
} from "@/lib/mock/notices-shared";

import {
  useHistory,
  useMarkRead,
  useNotYetRead,
  useNotice,
  useReadStatus,
} from "../../hooks/use-notices";
import { audienceText } from "../../lib/audience";
import { downloadCsv } from "../../lib/csv";
import { exportNotYetRead } from "../../services/notices.service";
import { useNoticeActions } from "../actions-provider";
import { NoticeMenu } from "../notice-menu";
import { SheetSkeleton, TabSkeleton } from "../skeleton/skeletons";
import { CategoryChip, Marks, StatusChip } from "../status-chip";

type Props = {
  id: string;
  tab: string | null;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
};

const digits = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? `92${d.slice(1)}` : d;
};

function NoticeTab({ d }: { d: Detail }) {
  const t = useTranslations("Notices.detail");
  const tt = useTranslations("Notices");
  const locale = useLocale();
  const f = useFormatter();
  const a = useNoticeActions();
  const available = (["en", "ur"] as const).filter((l) =>
    (d.title[l] + d.body[l]).trim(),
  );
  const first = pick(d.title, locale).locale;
  const [lang, setLang] = useState<Locale>(first);
  const [as, setAs] = useState<"parents" | "students" | "staff">("parents");
  const date = (iso: string) =>
    f.dateTime(new Date(iso), {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Karachi",
    });
  const reachable: Record<typeof as, boolean> = {
    parents: d.audience.groups.includes("parents"),
    students: d.audience.groups.includes("students"),
    staff:
      d.audience.groups.includes("teachers") ||
      d.audience.groups.includes("staff"),
  };
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={t("language")} className="flex gap-1">
          {available.map((l) => (
            <Button
              key={l}
              size="sm"
              variant={lang === l ? "default" : "outline"}
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
            >
              {t(`lang.${l}`)}
            </Button>
          ))}
        </div>
        {a.manager ? (
          <label className="text-muted-foreground ms-auto flex items-center gap-2 text-sm">
            {t("previewAs")}
            <Select
              items={(["parents", "students", "staff"] as const).map((v) => ({
                value: v,
                label: t(`as.${v}`),
              }))}
              value={as}
              onValueChange={(v) => setAs((v as typeof as) ?? "parents")}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(["parents", "students", "staff"] as const).map((v) => (
                  <SelectItem key={v} value={v}>
                    {t(`as.${v}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        ) : null}
      </div>
      {a.manager ? (
        <p role="status" className="text-muted-foreground text-xs">
          {reachable[as]
            ? t("visibleTo", { who: t(`as.${as}`) })
            : t("notVisibleTo", { who: t(`as.${as}`) })}
        </p>
      ) : null}
      <Card>
        <CardContent
          className="grid gap-3"
          lang={lang}
          dir={lang === "ur" ? "rtl" : "ltr"}
        >
          <h3 className="text-lg font-semibold">{d.title[lang]}</h3>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {d.body[lang]}
          </p>
        </CardContent>
      </Card>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">{t("audience")}</dt>
        <dd>
          {audienceText(d.audience, (k, v) => tt(k as never, v as never))}
        </dd>
        {d.publishAt ? (
          <>
            <dt className="text-muted-foreground">
              {t(d.status === "scheduled" ? "scheduledFor" : "published")}
            </dt>
            <dd>{date(d.publishAt)}</dd>
          </>
        ) : null}
        {d.expiresOn ? (
          <>
            <dt className="text-muted-foreground">{t("expires")}</dt>
            <dd>
              {f.dateTime(new Date(`${d.expiresOn}T12:00:00Z`), {
                dateStyle: "long",
                timeZone: "UTC",
              })}
            </dd>
          </>
        ) : null}
        <dt className="text-muted-foreground">{t("createdBy")}</dt>
        <dd>{d.createdBy}</dd>
        {d.edited ? (
          <>
            <dt className="text-muted-foreground">{t("edited")}</dt>
            <dd>{t("editedNote")}</dd>
          </>
        ) : null}
      </dl>
    </div>
  );
}

function Readers({ d }: { d: Detail }) {
  const t = useTranslations("Notices.readers");
  const tt = useTranslations("Notices");
  const f = useFormatter();
  const a = useNoticeActions();
  const [page, setPage] = useState(1);
  const stats = useReadStatus(d.id, true);
  const list = useNotYetRead(d.id, page, true);
  const [copied, setCopied] = useState(false);
  const pct = (n: number) =>
    f.number(n, { style: "percent", maximumFractionDigits: 0 });
  const rate = (read: number, reach: number) =>
    reach === 0 ? "—" : pct(read / reach);
  if (stats.isPending) return <TabSkeleton />;
  if (stats.isError || !stats.data)
    return (
      <div role="alert" className="grid gap-2 py-2 text-sm">
        {t("error")}
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => void stats.refetch()}
        >
          {t("retry")}
        </Button>
      </div>
    );
  const s = stats.data;
  const title = pick(d.title, "en").text;
  const message = t("followUp", { title });
  const pages = Math.max(1, Math.ceil((list.data?.total ?? 0) / 10));
  return (
    <div className="grid gap-5">
      <p className="text-2xl font-semibold tabular-nums">
        {s.rate === null ? "—" : pct(s.rate)}
        <span className="text-muted-foreground ms-2 text-sm font-normal">
          {t("readOf", { read: f.number(s.read), reach: f.number(s.reach) })}
        </span>
      </p>
      <section className="grid gap-2">
        <h3 className="text-sm font-semibold">{t("byGroup")}</h3>
        <ul className="grid gap-1 text-sm">
          {s.byGroup.map((g) => (
            <li key={g.group} className="flex justify-between gap-3">
              <span>{tt(`audience.groups.${g.group}`)}</span>
              <span className="tabular-nums">
                {rate(g.read, g.reach)} ·{" "}
                {t("readOf", {
                  read: f.number(g.read),
                  reach: f.number(g.reach),
                })}
              </span>
            </li>
          ))}
        </ul>
      </section>
      {s.bySection.length > 0 ? (
        <section className="grid gap-2">
          <h3 className="text-sm font-semibold">{t("bySection")}</h3>
          <ul className="grid gap-1 text-sm sm:grid-cols-2 sm:gap-x-6">
            {s.bySection.map((b) => (
              <li key={b.sectionId} className="flex justify-between gap-3">
                <span>{b.label}</span>
                <span className="tabular-nums">{rate(b.read, b.reach)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">{t("notYetRead")}</h3>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                await navigator.clipboard.writeText(message);
                setCopied(true);
                a.announce(t("copied"));
              }}
            >
              <Copy aria-hidden="true" />
              {copied ? t("copiedShort") : t("copyFollowUp")}
            </Button>
            {a.permissions.exportRecipients ? (
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const rows = (await exportNotYetRead(d.id)) ?? [];
                  // Name, phone and class only: nothing else leaves the system.
                  downloadCsv(`not-yet-read-${refLabel(d.ref)}.csv`, [
                    [t("name"), t("phone"), t("class")],
                    ...rows.map((r) => [
                      r.name,
                      r.phone ?? "",
                      r.classes.join(" / "),
                    ]),
                  ]);
                }}
              >
                <Download aria-hidden="true" />
                {t("export")}
              </Button>
            ) : null}
          </div>
        </div>
        {list.isPending ? (
          <TabSkeleton />
        ) : !list.data || list.data.rows.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("everyoneRead")}</p>
        ) : (
          <>
            <ul className="divide-y text-sm">
              {list.data.rows.map((r) => (
                <li
                  key={r.key}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span className="grid">
                    <span className="font-medium">{r.name}</span>
                    <span className="text-muted-foreground text-xs">
                      {tt(`audience.groups.${r.group}`)}
                      {r.classes.length ? ` · ${r.classes.join(", ")}` : ""}
                    </span>
                  </span>
                  {r.phone ? (
                    <span className="flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={
                          <a
                            href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}
                            aria-label={t("call", { name: r.name })}
                          />
                        }
                      >
                        <Phone aria-hidden="true" />
                        {t("callShort")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={
                          <a
                            href={`https://wa.me/${digits(r.phone)}?text=${encodeURIComponent(message)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={t("whatsapp", { name: r.name })}
                          />
                        }
                      >
                        <MessageCircle aria-hidden="true" />
                        {t("whatsappShort")}
                      </Button>
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
            <nav
              aria-label={t("pagination")}
              className="flex items-center justify-between gap-2"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                {t("previous")}
              </Button>
              <span className="text-sm tabular-nums">
                {t("pageOf", { page, pages })}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                {t("next")}
              </Button>
            </nav>
          </>
        )}
      </section>
    </div>
  );
}

function History({ id }: { id: string }) {
  const t = useTranslations("Notices.history");
  const f = useFormatter();
  const q = useHistory(id, true);
  if (q.isPending) return <TabSkeleton />;
  if (!q.data || q.data.length === 0)
    return <p className="text-muted-foreground py-2 text-sm">{t("empty")}</p>;
  return (
    <ol className="grid gap-3 text-sm">
      {q.data.map((e) => (
        <li key={e.id} className="grid gap-0.5">
          <span className="font-medium">{t(`actions.${e.action}`)}</span>
          <span className="text-muted-foreground text-xs">
            {t("by", {
              name: e.byName,
              when: f.dateTime(new Date(e.at), {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Karachi",
              }),
            })}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Body({ d }: { d: Detail }) {
  const t = useTranslations("Notices.detail");
  const a = useNoticeActions();
  const marked = useRef(false);
  const mark = useMarkRead();
  const [tab, setTab] = useState("notice");
  // Opening a notice marks it read, once.
  useEffect(() => {
    if (!a.manager && d.unread && !marked.current) {
      marked.current = true;
      void mark.mutateAsync(d.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.id, d.unread]);
  const live =
    d.status === "published" ||
    d.status === "expired" ||
    d.status === "archived";
  const showReaders = a.manager && a.permissions.readStatus && live;
  const showHistory = a.manager;
  if (!showReaders && !showHistory) return <NoticeTab d={d} />;
  return (
    <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
      <TabsList>
        <TabsTrigger value="notice">{t("tabs.notice")}</TabsTrigger>
        {showReaders ? (
          <TabsTrigger value="readers">{t("tabs.readers")}</TabsTrigger>
        ) : null}
        {showHistory ? (
          <TabsTrigger value="history">{t("tabs.history")}</TabsTrigger>
        ) : null}
      </TabsList>
      <TabsContent value="notice" className="pt-3">
        <NoticeTab d={d} />
      </TabsContent>
      {showReaders ? (
        <TabsContent value="readers" className="pt-3">
          {tab === "readers" ? <Readers d={d} /> : null}
        </TabsContent>
      ) : null}
      {showHistory ? (
        <TabsContent value="history" className="pt-3">
          {tab === "history" ? <History id={d.id} /> : null}
        </TabsContent>
      ) : null}
    </Tabs>
  );
}

/** One notice, with its readers and history for those who may see them. */
export function DetailSheet({ id, onClose, finalFocus }: Props) {
  const t = useTranslations("Notices.detail");
  const locale = useLocale();
  const side = useDirection() === "rtl" ? "left" : "right";
  const q = useNotice(id);
  const d = q.data;
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle className="flex flex-wrap items-center gap-2">
            {d ? pick(d.title, locale).text : t("loadingTitle")}
          </SheetTitle>
          <SheetDescription className="flex flex-wrap items-center gap-2">
            {d ? (
              <>
                <span className="tabular-nums">{refLabel(d.ref)}</span>
                <StatusChip status={d.status} />
                <CategoryChip category={d.category} />
                <Marks
                  pinned={d.pinned}
                  important={d.priority === "important"}
                />
                {d.edited ? (
                  <Badge variant="outline">{t("edited")}</Badge>
                ) : null}
              </>
            ) : q.isPending ? (
              t("loading")
            ) : (
              t("notFound")
            )}
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4 pb-4">
          {q.isPending ? (
            <SheetSkeleton />
          ) : q.isError ? (
            <div role="alert" className="grid gap-2 text-sm">
              {t("error")}
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => void q.refetch()}
              >
                {t("retry")}
              </Button>
            </div>
          ) : d ? (
            <>
              <div className="flex justify-end">
                <NoticeMenu
                  id={d.id}
                  title={pick(d.title, locale).text}
                  status={d.status}
                  hasRef={d.ref !== null}
                  showView={false}
                />
              </div>
              <Body d={d} />
            </>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
