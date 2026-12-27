"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, MessageCircle } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { InvitationInfo } from "@/lib/mock/roles-shared";

import {
  useInvitableStaff,
  useInviteUser,
  useRoleList,
} from "../../hooks/use-roles";
import { errorKey } from "../../lib/errors";
import { inviteSchema, type InviteInput } from "../../schemas/roles.schema";
import { type InvitationMessageInfo } from "../actions-provider";

import { FormButtons, ResultError, type DialogProps } from "./dialog-parts";

const OTHER = "";

/** The invitation text and its link. Nothing is sent from here: the owner copies it or opens WhatsApp. */
function Message({
  info,
  onClose,
}: {
  info: InvitationMessageInfo;
  onClose: () => void;
}) {
  const t = useTranslations("Roles.invite");
  const [copied, setCopied] = useState(false);
  const text = t("messageText", {
    name: info.name,
    link: info.link,
    expires: info.expiresAt,
  });
  return (
    <div className="grid gap-4">
      <p className="text-muted-foreground text-sm">{t("notSent")}</p>
      <Textarea readOnly rows={5} value={text} aria-label={t("messageLabel")} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t("copied") : t("copy")}
        </Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={
            <a
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
        >
          <MessageCircle aria-hidden="true" />
          {t("whatsapp")}
        </Button>
        <Button type="button" onClick={onClose}>
          {t("done")}
        </Button>
      </div>
    </div>
  );
}

/** Shown after a link is renewed from the people table. */
export function InvitationMessageDialog({
  info,
  onClose,
  finalFocus,
}: DialogProps & { info: InvitationMessageInfo }) {
  const t = useTranslations("Roles.invite");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>{t("renewedTitle", { name: info.name })}</DialogTitle>
          <DialogDescription>{t("renewedDescription")}</DialogDescription>
        </DialogHeader>
        <Message info={info} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}

export function InviteDialog({
  staffId,
  onClose,
  finalFocus,
}: DialogProps & { staffId: string }) {
  const t = useTranslations("Roles.invite");
  const te = useTranslations("Roles.errors");
  const tr = useTranslations("Roles.roles");
  const format = useFormatter();
  const staff = useInvitableStaff();
  const roles = useRoleList();
  const invite = useInviteUser();
  const [sent, setSent] = useState<InvitationMessageInfo | null>(null);
  const form = useForm<InviteInput>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      staffId,
      name: "",
      email: "",
      roleId: "teacher",
      acknowledgeOwner: false,
    },
  });
  const { errors } = form.formState;
  const [who, roleId] = useWatch({
    control: form.control,
    name: ["staffId", "roleId"],
  });
  const people = [
    { value: OTHER, label: t("notStaff") },
    ...(staff.data ?? []).map((p) => ({
      value: p.id,
      label: `${p.name} · ${p.designation}`,
    })),
  ];
  const roleItems = (roles.data ?? []).map((r) => ({
    value: r.id,
    label: r.kind === "system" ? tr(`systemNames.${r.id}` as never) : r.name,
  }));

  const submit = form.handleSubmit(async (input) => {
    const result = await invite.mutateAsync(input);
    if (result.ok && "invitation" in result && result.invitation) {
      const inv: InvitationInfo = result.invitation;
      const name = input.staffId
        ? (staff.data?.find((p) => p.id === input.staffId)?.name ?? input.name)
        : input.name;
      setSent({
        name,
        link: inv.link,
        expiresAt: format.dateTime(new Date(inv.expiresAt), {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "Asia/Karachi",
        }),
      });
      return;
    }
    if (!result.ok)
      form.setError("root", {
        message: result.error,
        type: result.detail ?? "",
      });
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>
            {sent ? t("createdTitle", { name: sent.name }) : t("title")}
          </DialogTitle>
          <DialogDescription>
            {sent ? t("createdDescription") : t("description")}
          </DialogDescription>
        </DialogHeader>
        {sent ? (
          <Message info={sent} onClose={onClose} />
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="invite-person">{t("person")}</FieldLabel>
                <Controller
                  control={form.control}
                  name="staffId"
                  render={({ field }) => (
                    <Select
                      items={people}
                      value={field.value}
                      onValueChange={(v) => field.onChange(v ?? OTHER)}
                    >
                      <SelectTrigger id="invite-person" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {people.map((p) => (
                          <SelectItem key={p.value || "other"} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              {who === OTHER ? (
                <Field data-invalid={Boolean(errors.name)}>
                  <FieldLabel htmlFor="invite-name">{t("name")}</FieldLabel>
                  <Input
                    id="invite-name"
                    aria-invalid={Boolean(errors.name)}
                    {...form.register("name")}
                  />
                  {errors.name?.message ? (
                    <FieldError>{te(errorKey(errors.name.message))}</FieldError>
                  ) : null}
                </Field>
              ) : null}
              <Field data-invalid={Boolean(errors.email)}>
                <FieldLabel htmlFor="invite-email">{t("email")}</FieldLabel>
                <Input
                  id="invite-email"
                  type="email"
                  aria-invalid={Boolean(errors.email)}
                  {...form.register("email")}
                />
                {errors.email?.message ? (
                  <FieldError>{te(errorKey(errors.email.message))}</FieldError>
                ) : null}
              </Field>
              <Field>
                <FieldLabel htmlFor="invite-role">{t("role")}</FieldLabel>
                <Controller
                  control={form.control}
                  name="roleId"
                  render={({ field }) => (
                    <Select
                      items={roleItems}
                      value={field.value}
                      onValueChange={(v) => v && field.onChange(v)}
                    >
                      <SelectTrigger id="invite-role" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roleItems.map((r) => (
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
                        id="invite-ack"
                        checked={field.value}
                        onCheckedChange={(c) => field.onChange(c === true)}
                      />
                    )}
                  />
                  <FieldLabel htmlFor="invite-ack">{t("ownerAck")}</FieldLabel>
                </Field>
              ) : null}
              {errors.acknowledgeOwner?.message ? (
                <FieldError>
                  {te(errorKey(errors.acknowledgeOwner.message))}
                </FieldError>
              ) : null}
            </FieldGroup>
            <p className="text-muted-foreground text-sm">{t("notSentYet")}</p>
            {errors.root?.message ? (
              <ResultError
                error={errors.root.message}
                detail={String(errors.root.type)}
              />
            ) : null}
            <FormButtons
              pending={invite.isPending}
              label={t("submit")}
              onCancel={onClose}
            />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
