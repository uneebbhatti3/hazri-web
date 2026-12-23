"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { LeaveDetail } from "@/lib/mock/staff-shared";

import {
  useCancelLeave,
  useDecideLeave,
  useLeaveRequest,
} from "../../hooks/use-staff";
import { errorKey } from "../../lib/errors";
import { decideSchema, type DecideInput } from "../../schemas/staff.schema";
import { useStaffActions } from "../actions-provider";

import { ResultError, type SheetProps } from "./dialog-parts";

/** One leave request: what it costs in uncovered periods, who else is away, and the decision. */
export function RequestSheet({
  id,
  onClose,
  finalFocus,
}: SheetProps & { id: string }) {
  const t = useTranslations("Staff.request");
  const side = useDirection() === "rtl" ? "left" : "right";
  const request = useLeaveRequest(id);
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        finalFocus={finalFocus}
        className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-lg data-[side=right]:sm:max-w-lg"
      >
        <SheetHeader>
          <SheetTitle>{t("title")}</SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>
        {request.isPending ? (
          <div className="grid gap-3 p-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-24" />
          </div>
        ) : request.data ? (
          <Detail r={request.data} onClose={onClose} />
        ) : (
          <p className="p-4 text-sm">{t("notFound")}</p>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Detail({ r, onClose }: { r: LeaveDetail; onClose: () => void }) {
  const t = useTranslations("Staff.request");
  const tl = useTranslations("Staff.leave");
  const te = useTranslations("Staff.errors");
  const format = useFormatter();
  const { permissions, announce } = useStaffActions();
  const decide = useDecideLeave(r.id);
  const cancel = useCancelLeave();
  const [error, setError] = useState<{ code: string; detail?: string } | null>(
    null,
  );
  const form = useForm<DecideInput>({
    resolver: zodResolver(decideSchema),
    defaultValues: { decision: "approve", comment: "" },
  });
  const { errors } = form.formState;
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  const pending = r.status === "pending";
  const canDecide = pending && permissions.leave && !r.own;

  const run = (decision: DecideInput["decision"]) => {
    form.setValue("decision", decision);
    return form.handleSubmit(async (input) => {
      setError(null);
      const result = await decide.mutateAsync(input);
      if (result.ok) {
        announce(t(decision === "approve" ? "approved" : "rejected"));
        return onClose();
      }
      setError({ code: result.error, detail: result.detail });
    })();
  };

  return (
    <div className="grid gap-4 p-4">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">{t("person")}</dt>
        <dd className="font-medium">
          {r.staffName}
          <span className="text-muted-foreground block text-xs font-normal">
            {r.designation}
          </span>
        </dd>
        <dt className="text-muted-foreground">{t("type")}</dt>
        <dd>{tl(`types.${r.type}`)}</dd>
        <dt className="text-muted-foreground">{t("dates")}</dt>
        <dd>
          {r.from === r.to ? date(r.from) : `${date(r.from)} – ${date(r.to)}`}
          <span className="text-muted-foreground block text-xs">
            {tl("days", { count: r.days })}
          </span>
        </dd>
        <dt className="text-muted-foreground">{t("reason")}</dt>
        <dd>{r.reason}</dd>
        <dt className="text-muted-foreground">{t("status")}</dt>
        <dd>
          <Badge variant={pending ? "default" : "secondary"}>
            {tl(`statuses.${r.status}`)}
          </Badge>
        </dd>
        {r.decidedOn ? (
          <>
            <dt className="text-muted-foreground">{t("decided")}</dt>
            <dd>
              {t("decidedBy", {
                name: r.decidedByName ?? t("owner"),
                date: date(r.decidedOn),
              })}
              {r.decisionComment ? (
                <span className="text-muted-foreground block text-xs">
                  {r.decisionComment}
                </span>
              ) : null}
            </dd>
          </>
        ) : null}
      </dl>

      {r.balance && r.balance.allowed !== null ? (
        <p className="text-sm">
          {t("balance", {
            type: tl(`types.${r.type}`),
            left: Math.max(0, r.balance.allowed - r.balance.used),
            allowed: r.balance.allowed,
          })}
        </p>
      ) : null}

      <section className="grid gap-2">
        <h3 className="text-sm font-medium">{t("costTitle")}</h3>
        {r.perDay.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("noCost")}</p>
        ) : (
          <>
            <p className="text-sm">
              {t("cost", { count: r.uncoveredPeriods })}
            </p>
            <ul className="text-muted-foreground grid gap-0.5 text-xs">
              {r.perDay.map((d) => (
                <li key={d.date} className="tabular-nums">
                  {t("costDay", { date: date(d.date), count: d.periods })}
                </li>
              ))}
            </ul>
          </>
        )}
        {r.clashes.length > 0 ? (
          <div className="border-warning/40 flex items-start gap-2 rounded-lg border p-3 text-sm">
            <TriangleAlert
              aria-hidden="true"
              className="text-warning mt-0.5 size-4 shrink-0"
            />
            <p>
              {t("clash", { names: r.clashes.map((c) => c.name).join(", ") })}
            </p>
          </div>
        ) : null}
      </section>

      {pending && r.own ? (
        <p role="status" className="text-sm font-medium">
          {t("own")}
        </p>
      ) : null}

      {canDecide ? (
        <form
          noValidate
          className="grid gap-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <FieldGroup>
            <Field data-invalid={Boolean(errors.comment)}>
              <FieldLabel htmlFor="decision-comment">{t("comment")}</FieldLabel>
              <Textarea
                id="decision-comment"
                rows={3}
                aria-invalid={Boolean(errors.comment)}
                {...form.register("comment")}
              />
              <p className="text-muted-foreground text-xs">
                {t("commentHint")}
              </p>
              {errors.comment?.message ? (
                <FieldError>{te(errorKey(errors.comment.message))}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>
          {error ? (
            <ResultError error={error.code} detail={error.detail} />
          ) : null}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={decide.isPending}
              onClick={() => run("reject")}
            >
              {t("reject")}
            </Button>
            <Button
              type="button"
              disabled={decide.isPending}
              onClick={() => run("approve")}
            >
              {decide.isPending ? <Spinner aria-hidden="true" /> : null}
              {t("approve")}
            </Button>
          </div>
        </form>
      ) : null}

      {permissions.leave && pending ? (
        <div className="flex justify-start">
          <Button
            type="button"
            variant="ghost"
            disabled={cancel.isPending}
            onClick={async () => {
              const result = await cancel.mutateAsync(r.id);
              if (result.ok) {
                announce(t("cancelled"));
                onClose();
              } else setError({ code: result.error });
            }}
          >
            {t("cancelRequest")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
