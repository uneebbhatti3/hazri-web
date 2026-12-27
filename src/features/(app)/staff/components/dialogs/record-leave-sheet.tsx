"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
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
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { LEAVE_TYPES, TODAY_ISO, workingDays } from "@/lib/mock/staff-shared";

import {
  useBalances,
  useRecordLeave,
  useStaffOptions,
} from "../../hooks/use-staff";
import { errorKey } from "../../lib/errors";
import {
  recordLeaveSchema,
  type RecordLeaveInput,
} from "../../schemas/staff.schema";
import { useStaffActions } from "../actions-provider";

import { FormButtons, ResultError, type SheetProps } from "./dialog-parts";

/** Record leave a staff member has been given. It counts as approved, by whoever records it. */
export function RecordLeaveSheet({
  staffId,
  onClose,
  finalFocus,
}: SheetProps & { staffId: string }) {
  const t = useTranslations("Staff.record");
  const te = useTranslations("Staff.errors");
  const side = useDirection() === "rtl" ? "left" : "right";
  const { announce } = useStaffActions();
  const options = useStaffOptions();
  const record = useRecordLeave();
  const form = useForm<RecordLeaveInput>({
    resolver: zodResolver(recordLeaveSchema),
    defaultValues: {
      staffId,
      type: "casual",
      from: TODAY_ISO,
      to: TODAY_ISO,
      reason: "",
    },
  });
  const { errors } = form.formState;
  const [who, type, from, to] = useWatch({
    control: form.control,
    name: ["staffId", "type", "from", "to"],
  });
  const balances = useBalances(who, from || TODAY_ISO);
  const balance = balances.data?.find((b) => b.type === type);
  const left =
    balance && balance.allowed !== null
      ? Math.max(0, balance.allowed - balance.used)
      : null;
  const days = from && to && to >= from ? workingDays(from, to) : 0;
  const people = (options.data ?? []).map((p) => ({
    value: p.id,
    label: `${p.name} · ${p.designation}`,
  }));
  const types = LEAVE_TYPES.map((v) => ({ value: v, label: t(`types.${v}`) }));

  const submit = form.handleSubmit(async (input) => {
    const result = await record.mutateAsync(input);
    if (result.ok) {
      announce(t("saved"));
      return onClose();
    }
    form.setError("root", { message: result.error });
  });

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
        <form noValidate onSubmit={submit} className="grid gap-4 p-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.staffId)}>
              <FieldLabel htmlFor="record-staff">{t("person")}</FieldLabel>
              <Controller
                control={form.control}
                name="staffId"
                render={({ field }) => (
                  <Select
                    items={people}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="record-staff" className="w-full">
                      <SelectValue placeholder={t("choosePerson")} />
                    </SelectTrigger>
                    <SelectContent>
                      {people.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.staffId?.message ? (
                <FieldError>{te(errorKey(errors.staffId.message))}</FieldError>
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="record-type">{t("type")}</FieldLabel>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <Select
                    items={types}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="record-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {types.map((i) => (
                        <SelectItem key={i.value} value={i.value}>
                          {i.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {left !== null && balance?.allowed != null ? (
                <p className="text-muted-foreground text-xs">
                  {t("balance", { left, allowed: balance.allowed })}
                </p>
              ) : null}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.from)}>
                <FieldLabel htmlFor="record-from">{t("from")}</FieldLabel>
                <Input
                  id="record-from"
                  type="date"
                  {...form.register("from")}
                />
              </Field>
              <Field data-invalid={Boolean(errors.to)}>
                <FieldLabel htmlFor="record-to">{t("to")}</FieldLabel>
                <Input id="record-to" type="date" {...form.register("to")} />
              </Field>
            </div>
            <p className="text-muted-foreground text-sm" aria-live="polite">
              {t("days", { count: days })}
            </p>
            <Field data-invalid={Boolean(errors.reason)}>
              <FieldLabel htmlFor="record-reason">{t("reason")}</FieldLabel>
              <Textarea
                id="record-reason"
                rows={3}
                aria-invalid={Boolean(errors.reason)}
                {...form.register("reason")}
              />
              {errors.reason?.message ? (
                <FieldError>{te(errorKey(errors.reason.message))}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>
          {errors.root?.message ? (
            <ResultError
              error={errors.root.message}
              detail={left !== null ? String(left) : undefined}
            />
          ) : null}
          <FormButtons
            pending={record.isPending}
            label={t("save")}
            onCancel={onClose}
          />
        </form>
      </SheetContent>
    </Sheet>
  );
}
