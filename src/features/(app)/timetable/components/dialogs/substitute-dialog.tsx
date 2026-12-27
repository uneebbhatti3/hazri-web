"use client";

import { TriangleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import type { Suggestion } from "@/lib/mock/timetable";
import { cn } from "@/lib/utils";

import { useAssignSubstitute, useSuggestions } from "../../hooks/use-timetable";
import { formatDay, formatTime } from "../../lib/format";
import { useTimetableActions, type DialogAction } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

type Props = DialogProps<Extract<DialogAction, { type: "substitute" }>>;

function Option({
  s,
  selected,
  onSelect,
  chips,
}: {
  s: Suggestion;
  selected: boolean;
  onSelect: () => void;
  chips: boolean;
}) {
  const t = useTranslations("Timetable.dialog.substitute");
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "h-auto w-full flex-col items-start gap-1 rounded-md py-2",
        selected && "border-primary bg-primary-soft",
      )}
    >
      <span className="font-medium">{s.name}</span>
      <span className="flex flex-wrap gap-1">
        {chips && s.sameSubject ? (
          <Badge className="rounded-md" variant="secondary">
            {t("sameSubject")}
          </Badge>
        ) : null}
        <Badge className="rounded-md" variant="outline">
          {t("periodsToday", { count: s.periodsToday })}
        </Badge>
        <Badge className="rounded-md" variant="outline">
          {t("weekly", { count: s.weeklyLoad })}
        </Badge>
        {s.wouldExceedDaily ? (
          <Badge variant="outline" className="text-warning gap-1 rounded-md">
            <TriangleAlert aria-hidden="true" className="size-3" />
            {t("heavyDay")}
          </Badge>
        ) : null}
      </span>
    </Button>
  );
}

/** Pick who covers an away teacher's period: ranked suggestions, then everyone who is free. */
export function SubstituteDialog({ action, onClose, finalFocus }: Props) {
  const t = useTranslations("Timetable.dialog.substitute");
  const format = useFormatter();
  const { announce } = useTimetableActions();
  const { target } = action;
  const data = useSuggestions(target);
  const assign = useAssignSubstitute();
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<{ error: string; detail?: string } | null>(
    null,
  );

  const info = data.data;
  const chosen = info?.all.find((s) => s.teacherId === picked);
  const filtered = (info?.all ?? []).filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked) return;
    const result = await assign.mutateAsync({
      ...target,
      substituteId: picked,
    });
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    setError(result);
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        finalFocus={finalFocus}
        className="max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>
            {t(info?.currentSubstituteId ? "changeTitle" : "title")}
          </DialogTitle>
          <DialogDescription>
            {info
              ? t("slot", {
                  section: info.label,
                  subject: info.subject,
                  day: formatDay(format, target.day, "long"),
                  start: formatTime(format, info.start),
                  end: formatTime(format, info.end),
                  teacher: info.away,
                })
              : t("loading")}
          </DialogDescription>
        </DialogHeader>
        {data.isPending ? (
          <div className="grid gap-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        ) : !info ? (
          <ResultError error="notFound" />
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <section className="grid gap-2" aria-label={t("suggested")}>
              <h3 className="text-sm font-medium">{t("suggested")}</h3>
              {info.suggestions.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t("noneFree")}</p>
              ) : (
                info.suggestions.map((s) => (
                  <Option
                    key={s.teacherId}
                    s={s}
                    chips
                    selected={picked === s.teacherId}
                    onSelect={() => setPicked(s.teacherId)}
                  />
                ))
              )}
            </section>
            <section className="grid gap-2" aria-label={t("allFree")}>
              <h3 className="text-sm font-medium">
                {t("allFree", { count: info.all.length })}
              </h3>
              <InputGroup>
                <InputGroupInput
                  type="search"
                  aria-label={t("search")}
                  placeholder={t("search")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </InputGroup>
              <ul className="grid max-h-48 gap-1 overflow-y-auto">
                {filtered.map((s) => (
                  <li key={s.teacherId}>
                    <Option
                      s={s}
                      chips={false}
                      selected={picked === s.teacherId}
                      onSelect={() => setPicked(s.teacherId)}
                    />
                  </li>
                ))}
                {filtered.length === 0 ? (
                  <li className="text-muted-foreground p-2 text-sm">
                    {t("noMatch")}
                  </li>
                ) : null}
              </ul>
            </section>
            {chosen?.wouldExceedDaily ? (
              <p
                role="status"
                className="text-warning flex items-start gap-2 text-sm"
              >
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                {t("exceedWarning", { name: chosen.name })}
              </p>
            ) : null}
            {error ? <ResultError {...error} /> : null}
            <FormButtons
              pending={assign.isPending}
              disabled={!picked}
              label={t(info.currentSubstituteId ? "change" : "assign")}
              onCancel={onClose}
            />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
