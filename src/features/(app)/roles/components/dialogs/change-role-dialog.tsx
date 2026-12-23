"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { messageKey, type AccountRow } from "@/lib/mock/roles-shared";

import { useChangeRole, useMatrix } from "../../hooks/use-roles";
import { errorKey } from "../../lib/errors";
import {
  changeRoleSchema,
  type ChangeRoleInput,
} from "../../schemas/roles.schema";
import { useRolesActions } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

/** Pick the new role, and see in plain words what the person gains and loses. */
export function ChangeRoleDialog({
  account,
  onClose,
  finalFocus,
}: DialogProps & { account: AccountRow }) {
  const t = useTranslations("Roles.change");
  const te = useTranslations("Roles.errors");
  const tr = useTranslations("Roles.roles");
  const tp = useTranslations("Roles.permissions");
  const { announce } = useRolesActions();
  const matrix = useMatrix();
  const change = useChangeRole(account.id);
  const form = useForm<ChangeRoleInput>({
    resolver: zodResolver(changeRoleSchema),
    defaultValues: { roleId: account.roleId, acknowledgeOwner: false },
  });
  const { errors } = form.formState;
  const roleId = useWatch({ control: form.control, name: "roleId" });
  const roles = matrix.data?.roles ?? [];
  const name = (r: { id: string; name: string; kind: string }) =>
    r.kind === "system" ? tr(`systemNames.${r.id}` as never) : r.name;
  const items = roles.map((r) => ({ value: r.id, label: name(r) }));
  const label = (k: string) => tp(`${messageKey(k)}.label` as never);
  const had = new Set<string>(matrix.data?.granted[account.roleId] ?? []);
  const will = new Set<string>(matrix.data?.granted[roleId] ?? []);
  const loses = [...had].filter((k) => !will.has(k)).map(label);
  const gains = [...will].filter((k) => !had.has(k)).map(label);
  const same = roleId === account.roleId;

  const submit = form.handleSubmit(async (input) => {
    const result = await change.mutateAsync(input);
    if (result.ok) {
      announce(t("saved", { name: account.name }));
      return onClose();
    }
    form.setError("root", { message: result.error });
  });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title", { name: account.name })}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="change-role">{t("role")}</FieldLabel>
              <Controller
                control={form.control}
                name="roleId"
                render={({ field }) => (
                  <Select
                    items={items}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="change-role" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {items.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          {r.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            {roleId === "owner" ? (
              <Field
                orientation="horizontal"
                data-invalid={Boolean(errors.acknowledgeOwner)}
              >
                <Controller
                  control={form.control}
                  name="acknowledgeOwner"
                  render={({ field }) => (
                    <Checkbox
                      id="change-ack"
                      checked={field.value}
                      onCheckedChange={(c) => field.onChange(c === true)}
                    />
                  )}
                />
                <FieldLabel htmlFor="change-ack">{t("ownerAck")}</FieldLabel>
              </Field>
            ) : null}
            {errors.acknowledgeOwner?.message ? (
              <FieldError>
                {te(errorKey(errors.acknowledgeOwner.message))}
              </FieldError>
            ) : null}
          </FieldGroup>
          <div className="grid gap-1 text-sm" aria-live="polite">
            {same ? (
              <p className="text-muted-foreground">{t("same")}</p>
            ) : (
              <>
                <p>
                  <span className="font-medium">{t("loses")}</span>{" "}
                  {loses.length ? loses.join(", ") : t("nothing")}
                </p>
                <p>
                  <span className="font-medium">{t("gains")}</span>{" "}
                  {gains.length ? gains.join(", ") : t("nothing")}
                </p>
              </>
            )}
          </div>
          {errors.root?.message ? (
            <ResultError error={errors.root.message} />
          ) : null}
          <FormButtons
            pending={change.isPending}
            label={t("submit")}
            disabled={same}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
