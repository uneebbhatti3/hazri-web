"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { useCreateRole, useRoleList } from "../../hooks/use-roles";
import { errorKey } from "../../lib/errors";
import {
  createRoleSchema,
  type CreateRoleInput,
} from "../../schemas/roles.schema";
import { useRolesActions } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

/** A short form: a name, a description and what to start from. It opens the role sheet afterwards. */
export function CreateRoleDialog({ onClose, finalFocus }: DialogProps) {
  const t = useTranslations("Roles.create");
  const te = useTranslations("Roles.errors");
  const tr = useTranslations("Roles.roles");
  const { announce, openRole } = useRolesActions();
  const roles = useRoleList();
  const create = useCreateRole();
  const form = useForm<CreateRoleInput>({
    resolver: zodResolver(createRoleSchema),
    defaultValues: { name: "", description: "", from: "blank" },
  });
  const { errors } = form.formState;
  const starts = [
    { value: "blank", label: t("blank") },
    ...(roles.data ?? []).map((r) => ({
      value: r.id,
      label: t("copyOf", {
        name: r.kind === "system" ? tr(`systemNames.${r.id}` as never) : r.name,
      }),
    })),
  ];
  const submit = form.handleSubmit(async (input) => {
    const result = await create.mutateAsync(input);
    if (result.ok) {
      announce(t("saved", { name: input.name }));
      onClose();
      openRole(result.id);
      return;
    }
    form.setError("root", { message: result.error });
  });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="grid gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel htmlFor="role-name">{t("name")}</FieldLabel>
              <Input
                id="role-name"
                aria-invalid={Boolean(errors.name)}
                {...form.register("name")}
              />
              {errors.name?.message ? (
                <FieldError>{te(errorKey(errors.name.message))}</FieldError>
              ) : null}
            </Field>
            <Field data-invalid={Boolean(errors.description)}>
              <FieldLabel htmlFor="role-description">
                {t("descriptionLabel")}
              </FieldLabel>
              <Textarea
                id="role-description"
                rows={2}
                {...form.register("description")}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="role-from">{t("startFrom")}</FieldLabel>
              <Controller
                control={form.control}
                name="from"
                render={({ field }) => (
                  <Select
                    items={starts}
                    value={field.value}
                    onValueChange={(v) => v && field.onChange(v)}
                  >
                    <SelectTrigger id="role-from" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {starts.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </FieldGroup>
          <p className="text-muted-foreground text-sm">{t("scopeNote")}</p>
          {errors.root?.message ? (
            <ResultError error={errors.root.message} />
          ) : null}
          <FormButtons
            pending={create.isPending}
            label={t("submit")}
            onCancel={onClose}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
