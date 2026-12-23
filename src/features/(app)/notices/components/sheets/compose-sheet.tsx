"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { Info, Users } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BODY_MAX,
  CATEGORIES,
  DUES_CHOICES,
  GROUPS,
  PRIORITIES,
  TITLE_MAX,
  pick,
  type Audience,
  type Group,
  type Template,
} from "@/lib/mock/notices-shared";

import {
  useClock,
  useCreateNotice,
  useNotice,
  useReach,
  useSectionOptions,
  useTemplates,
  useUpdateNotice,
} from "../../hooks/use-notices";
import { errorKey } from "../../lib/errors";
import type { NoticeInput } from "../../schemas/notice.schema";
import { useNoticeActions } from "../actions-provider";
import { SheetSkeleton } from "../skeleton/skeletons";

import { blank, fromDetail, fromTemplate, problems } from "./compose-form";

type Props = {
  editId: string | null;
  dues: string | null;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
};

const WINGS = ["primary", "middle", "secondary"] as const;

function Form({
  initial,
  editId,
  status,
  onClose,
  finalFocus,
}: {
  initial: NoticeInput;
  editId: string | null;
  status: "draft" | "scheduled" | "published" | "expired" | "archived" | null;
  onClose: () => void;
  finalFocus: () => HTMLElement | null;
}) {
  const t = useTranslations("Notices.compose");
  const tt = useTranslations("Notices");
  const te = useTranslations("Notices.errors");
  const locale = useLocale();
  const f = useFormatter();
  const a = useNoticeActions();
  const side = useDirection() === "rtl" ? "left" : "right";
  const create = useCreateNotice();
  const update = useUpdateNotice(editId ?? "");
  const clock = useClock();
  const templates = useTemplates();
  const sections = useSectionOptions();
  const [v, setV] = useState<NoticeInput>(initial);
  const [lang, setLang] = useState<"en" | "ur">(locale === "ur" ? "ur" : "en");
  const [confirm, setConfirm] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);

  // A published notice keeps its audience and schedule: only its text can be corrected.
  const locked =
    status === "published" || status === "expired" || status === "archived";
  const dirty = JSON.stringify(v) !== JSON.stringify(initial);
  const set = <K extends keyof NoticeInput>(k: K, value: NoticeInput[K]) =>
    setV((x) => ({ ...x, [k]: value }));
  const setText = (l: "en" | "ur", k: "title" | "body", value: string) =>
    setV((x) => ({ ...x, [l]: { ...x[l], [k]: value } }));

  const audience: Audience = {
    groups: v.groups,
    scope: v.scope,
    sections: v.scope === "sections" ? v.sections : [],
    duesDays: v.duesDays,
  };
  const reach = useReach(audience);
  const list = problems(
    v,
    reach.data?.total ?? null,
    clock.data?.now ?? null,
    locked,
  );
  const blocked = list.length > 0;
  const going = v.mode !== "draft" && !locked;
  const pending = create.isPending || update.isPending;
  const canPublish = a.permissions.publish;

  const run = async () => {
    setError(null);
    const r = editId
      ? await update.mutateAsync(v)
      : await create.mutateAsync(v);
    if (!r.ok) return setError(r.error);
    a.announce(
      t(
        locked || v.mode === "draft"
          ? "savedDraft"
          : v.mode === "now"
            ? "publishedDone"
            : "scheduledDone",
      ),
    );
    onClose();
  };
  const submit = () => {
    setTried(true);
    if (blocked) return;
    if (going) setConfirm(true);
    else void run();
  };
  const request = (open: boolean) => {
    if (open) return;
    if (dirty) setDiscard(true);
    else onClose();
  };

  const toggleGroup = (g: Group, on: boolean) =>
    set("groups", on ? [...v.groups, g] : v.groups.filter((x) => x !== g));
  const scoped = v.groups.includes("parents") || v.groups.includes("students");
  const toggleSection = (id: string, on: boolean) =>
    set(
      "sections",
      on ? [...v.sections, id] : v.sections.filter((x) => x !== id),
    );
  const secs = sections.data ?? [];
  const wing = (w: (typeof WINGS)[number]) => {
    const ids = secs.filter((s) => s.wing === w).map((s) => s.id);
    const all = ids.every((id) => v.sections.includes(id));
    set(
      "sections",
      all
        ? v.sections.filter((s) => !ids.includes(s))
        : [...new Set([...v.sections, ...ids])],
    );
  };
  const whenItems = [
    ...(status === "scheduled"
      ? []
      : [{ value: "draft", label: t("when.draft") }]),
    ...(canPublish
      ? [
          { value: "now", label: t("when.now") },
          { value: "later", label: t("when.later") },
        ]
      : []),
  ];
  const tpl = (templates.data ?? []) as Template[];
  const show = (code: string) => tried && list.includes(code);
  const submitLabel = locked
    ? t("saveChanges")
    : v.mode === "draft"
      ? t("saveDraft")
      : v.mode === "now"
        ? t("publish")
        : t("schedule");

  const reachText = reach.data
    ? t("reach", { count: f.number(reach.data.total) })
    : v.groups.length === 0
      ? t("reachNone")
      : t("reachLoading");

  return (
    <>
      <Sheet open onOpenChange={request}>
        <SheetContent
          side={side}
          finalFocus={finalFocus}
          className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        >
          <SheetHeader>
            <SheetTitle>
              {editId ? t("editTitle") : t("createTitle")}
            </SheetTitle>
            <SheetDescription>{t("description")}</SheetDescription>
          </SheetHeader>
          <form
            className="grid gap-6 px-4 pb-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {locked ? (
              <p
                role="status"
                className="bg-muted flex items-start gap-2 rounded-lg p-3 text-sm"
              >
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {t("lockedNote")}
              </p>
            ) : null}

            <fieldset className="grid gap-3">
              <legend className="mb-1 text-sm font-semibold">
                {t("content")}
              </legend>
              {!editId && tpl.length > 0 ? (
                <label className="grid gap-1 text-sm">
                  {t("template")}
                  <Select
                    items={[
                      { value: "", label: t("noTemplate") },
                      ...tpl.map((x) => ({
                        value: x.id,
                        label: t(`templates.${x.id}` as never),
                      })),
                    ]}
                    value=""
                    onValueChange={(id) => {
                      const x = tpl.find((y) => y.id === id);
                      if (x) setV((cur) => fromTemplate(x, cur));
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-72">
                      <SelectValue placeholder={t("noTemplate")} />
                    </SelectTrigger>
                    <SelectContent>
                      {tpl.map((x) => (
                        <SelectItem key={x.id} value={x.id}>
                          {t(`templates.${x.id}` as never)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              ) : null}
              <Tabs
                value={lang}
                onValueChange={(x) => setLang(x === "ur" ? "ur" : "en")}
              >
                <TabsList>
                  <TabsTrigger value="en">{t("english")}</TabsTrigger>
                  <TabsTrigger value="ur">{t("urdu")}</TabsTrigger>
                </TabsList>
                {(["en", "ur"] as const).map((l) => (
                  <TabsContent key={l} value={l} className="grid gap-3 pt-3">
                    <div className="grid gap-1">
                      <label
                        htmlFor={`title-${l}`}
                        className="text-sm font-medium"
                      >
                        {t("titleLabel")}
                      </label>
                      <Input
                        id={`title-${l}`}
                        value={v[l].title}
                        maxLength={TITLE_MAX}
                        lang={l}
                        dir={l === "ur" ? "rtl" : "ltr"}
                        onChange={(e) => setText(l, "title", e.target.value)}
                        aria-describedby={`title-count-${l}`}
                      />
                      <span
                        id={`title-count-${l}`}
                        className="text-muted-foreground text-xs tabular-nums"
                      >
                        {f.number(v[l].title.length)}/{f.number(TITLE_MAX)}
                      </span>
                    </div>
                    <div className="grid gap-1">
                      <label
                        htmlFor={`body-${l}`}
                        className="text-sm font-medium"
                      >
                        {t("bodyLabel")}
                      </label>
                      <Textarea
                        id={`body-${l}`}
                        rows={8}
                        value={v[l].body}
                        maxLength={BODY_MAX}
                        lang={l}
                        dir={l === "ur" ? "rtl" : "ltr"}
                        onChange={(e) => setText(l, "body", e.target.value)}
                        aria-describedby={`body-count-${l}`}
                      />
                      <span
                        id={`body-count-${l}`}
                        className="text-muted-foreground text-xs tabular-nums"
                      >
                        {f.number(v[l].body.length)}/{f.number(BODY_MAX)}
                      </span>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
              <p className="text-muted-foreground text-xs">
                {t("languageHint")}
              </p>
              {(["noLanguage", "tooLong", "incomplete"] as const).map((c) =>
                show(c) ? (
                  <div key={c} role="alert">
                    <FieldError>{te(c)}</FieldError>
                  </div>
                ) : null,
              )}
            </fieldset>

            <fieldset className="grid gap-3">
              <legend className="mb-1 text-sm font-semibold">
                {t("details")}
              </legend>
              <div className="flex flex-wrap gap-4">
                <label className="grid gap-1 text-sm">
                  {t("category")}
                  <Select
                    items={CATEGORIES.map((c) => ({
                      value: c,
                      label: tt(`categories.${c}` as never),
                    }))}
                    value={v.category}
                    onValueChange={(x) =>
                      x && set("category", x as NoticeInput["category"])
                    }
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {tt(`categories.${c}` as never)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="grid gap-1 text-sm">
                  {t("priority")}
                  <Select
                    items={PRIORITIES.map((p) => ({
                      value: p,
                      label: tt(`priorities.${p}`),
                    }))}
                    value={v.priority}
                    onValueChange={(x) =>
                      x && set("priority", x as NoticeInput["priority"])
                    }
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {tt(`priorities.${p}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              </div>
              <label className="flex items-center gap-3 text-sm">
                <Switch
                  checked={v.pinned}
                  onCheckedChange={(on) => set("pinned", on)}
                />
                {t("pin")}
              </label>
              {show("pinNeedsExpiry") ? (
                <div role="alert">
                  <FieldError>{te("pinNeedsExpiry")}</FieldError>
                </div>
              ) : null}
            </fieldset>

            <fieldset className="grid gap-3" disabled={locked}>
              <legend className="mb-1 text-sm font-semibold">
                {t("audience")}
              </legend>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {GROUPS.map((g) => (
                  <label key={g} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={v.groups.includes(g)}
                      disabled={locked}
                      onCheckedChange={(on) => toggleGroup(g, on === true)}
                    />
                    {tt(`audience.groups.${g}`)}
                  </label>
                ))}
              </div>
              {show("noAudience") ? (
                <div role="alert">
                  <FieldError>{te("noAudience")}</FieldError>
                </div>
              ) : null}
              {scoped ? (
                <div className="grid gap-3">
                  <div
                    role="group"
                    aria-label={t("scope")}
                    className="flex gap-2"
                  >
                    {(["school", "sections"] as const).map((s) => (
                      <Button
                        key={s}
                        type="button"
                        size="sm"
                        variant={v.scope === s ? "default" : "outline"}
                        aria-pressed={v.scope === s}
                        disabled={locked}
                        onClick={() => set("scope", s)}
                      >
                        {t(`scopes.${s}`)}
                      </Button>
                    ))}
                  </div>
                  {v.scope === "sections" ? (
                    <div className="grid gap-2">
                      <div className="flex flex-wrap gap-2">
                        {WINGS.map((w) => (
                          <Button
                            key={w}
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={locked}
                            onClick={() => wing(w)}
                          >
                            {t(`wings.${w}`)}
                          </Button>
                        ))}
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={locked}
                          onClick={() => set("sections", [])}
                        >
                          {t("clearSections")}
                        </Button>
                      </div>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-x-3 gap-y-2">
                        {secs.map((s) => (
                          <label
                            key={s.id}
                            className="flex items-center gap-2 text-sm"
                          >
                            <Checkbox
                              checked={v.sections.includes(s.id)}
                              disabled={locked}
                              onCheckedChange={(on) =>
                                toggleSection(s.id, on === true)
                              }
                            />
                            {s.label}
                          </label>
                        ))}
                      </div>
                      {show("noSections") ? (
                        <div role="alert">
                          <FieldError>{te("noSections")}</FieldError>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
              {a.permissions.dues && v.groups.includes("parents") ? (
                <label className="grid gap-1 text-sm">
                  {t("dues")}
                  <Select
                    items={[
                      { value: "", label: t("duesAny") },
                      ...DUES_CHOICES.map((d) => ({
                        value: String(d),
                        label: t("duesDays", { days: d }),
                      })),
                    ]}
                    value={v.duesDays === null ? "" : String(v.duesDays)}
                    onValueChange={(x) => set("duesDays", x ? Number(x) : null)}
                  >
                    <SelectTrigger className="w-full sm:w-72">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t("duesAny")}</SelectItem>
                      {DUES_CHOICES.map((d) => (
                        <SelectItem key={d} value={String(d)}>
                          {t("duesDays", { days: d })}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              ) : null}
              <p
                className="bg-muted flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
                role="status"
                aria-live="polite"
                aria-busy={reach.isFetching || reach.settling}
              >
                <Users aria-hidden="true" className="size-4 shrink-0" />
                {reachText}
              </p>
              {show("noReach") ? (
                <div role="alert">
                  <FieldError>{te("noReach")}</FieldError>
                </div>
              ) : null}
            </fieldset>

            <fieldset className="grid gap-3" disabled={locked}>
              <legend className="mb-1 text-sm font-semibold">
                {t("schedule")}
              </legend>
              <div className="flex flex-wrap items-end gap-4">
                <label className="grid gap-1 text-sm">
                  {t("when.label")}
                  <Select
                    items={whenItems}
                    value={v.mode}
                    onValueChange={(x) =>
                      x && set("mode", x as NoticeInput["mode"])
                    }
                  >
                    <SelectTrigger className="w-56" disabled={locked}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {whenItems.map((i) => (
                        <SelectItem key={i.value} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                {v.mode === "later" ? (
                  <>
                    <label className="grid gap-1 text-sm">
                      {t("date")}
                      <Input
                        type="date"
                        className="w-40"
                        value={v.date}
                        min={clock.data?.now.slice(0, 10)}
                        disabled={locked}
                        onChange={(e) => set("date", e.target.value)}
                      />
                    </label>
                    <label className="grid gap-1 text-sm">
                      {t("time")}
                      <Input
                        type="time"
                        className="w-32"
                        value={v.time}
                        disabled={locked}
                        onChange={(e) => set("time", e.target.value)}
                      />
                    </label>
                  </>
                ) : null}
              </div>
              {show("pastSchedule") ? (
                <div role="alert">
                  <FieldError>{te("pastSchedule")}</FieldError>
                </div>
              ) : null}
              <label className="grid gap-1 text-sm">
                {t("expires")}
                <Input
                  type="date"
                  className="w-40"
                  value={v.expiresOn}
                  min={
                    v.mode === "later" && v.date
                      ? v.date
                      : clock.data?.now.slice(0, 10)
                  }
                  disabled={locked}
                  onChange={(e) => set("expiresOn", e.target.value)}
                />
                <span className="text-muted-foreground text-xs">
                  {t("expiresHint")}
                </span>
              </label>
              {show("badExpiry") ? (
                <div role="alert">
                  <FieldError>{te("badExpiry")}</FieldError>
                </div>
              ) : null}
            </fieldset>

            {error ? (
              <div role="alert">
                <FieldError>{te(errorKey(error))}</FieldError>
              </div>
            ) : null}
            <SheetFooter className="flex-row justify-end gap-2 p-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => request(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <>
                    <Spinner aria-hidden="true" />
                    {t("saving")}
                  </>
                ) : (
                  submitLabel
                )}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                v.mode === "now"
                  ? "confirmPublishTitle"
                  : "confirmScheduleTitle",
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                v.mode === "now" ? "confirmPublishBody" : "confirmScheduleBody",
                {
                  count: f.number(reach.data?.total ?? 0),
                  title: pick({ en: v.en.title, ur: v.ur.title }, locale).text,
                },
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirm(false);
                void run();
              }}
            >
              {v.mode === "now" ? t("publish") : t("schedule")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("discardTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("discardBody")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("keepEditing")}</AlertDialogCancel>
            <AlertDialogAction onClick={onClose}>
              {t("discard")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** Create or edit a notice. Loads the notice first when editing. */
export function ComposeSheet({ editId, dues, onClose, finalFocus }: Props) {
  const a = useNoticeActions();
  const t = useTranslations("Notices.compose");
  const side = useDirection() === "rtl" ? "left" : "right";
  const q = useNotice(editId);
  const initial = useMemo(
    () =>
      editId
        ? q.data
          ? fromDetail(q.data)
          : null
        : blank(dues, a.permissions.dues),
    [editId, q.data, dues, a.permissions.dues],
  );
  if (!initial)
    return (
      <Sheet open onOpenChange={(open) => !open && onClose()}>
        <SheetContent
          side={side}
          finalFocus={finalFocus}
          className="w-full data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl"
        >
          <SheetHeader>
            <SheetTitle>{t("editTitle")}</SheetTitle>
            <SheetDescription>
              {q.isPending ? t("loading") : t("notFound")}
            </SheetDescription>
          </SheetHeader>
          {q.isPending ? <SheetSkeleton /> : null}
        </SheetContent>
      </Sheet>
    );
  return (
    <Form
      key={editId ?? "new"}
      initial={initial}
      editId={editId}
      status={q.data?.status ?? null}
      onClose={onClose}
      finalFocus={finalFocus}
    />
  );
}
