"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import { useCreateLead } from "../hooks/use-create-lead";
import {
  leadSchema,
  ROLES,
  SIZES,
  type Lead,
  type LeadInput,
} from "../schemas/lead.schema";

import { CONTROL_CLASS, Field } from "./field";

const FIELDS = [
  "name",
  "school",
  "role",
  "city",
  "phone",
  "size",
  "message",
  "consent",
] as const;

type FieldName = (typeof FIELDS)[number];

const ERROR_KEYS = [
  "required",
  "tooLong",
  "choose",
  "phone",
  "consent",
] as const;

const TEXT_FIELDS = [
  { name: "name", autoComplete: "name", type: "text" },
  { name: "school", autoComplete: "organization", type: "text" },
  { name: "city", autoComplete: "address-level2", type: "text" },
  { name: "phone", autoComplete: "tel", type: "tel" },
] as const;

export function PilotForm() {
  const t = useTranslations("PilotForm");
  const enabled = env.NEXT_PUBLIC_LEADS_ENABLED === "true";
  const mutation = useCreateLead();
  const summaryRef = useRef<HTMLDivElement>(null);
  const [unsent, setUnsent] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, submitCount },
  } = useForm<LeadInput, unknown, Lead>({
    resolver: zodResolver(leadSchema),
    mode: "onTouched",
    shouldFocusError: false,
    defaultValues: {
      name: "",
      school: "",
      city: "",
      phone: "",
      message: "",
      consent: false,
      website: "",
    },
  });

  const errorFor = (field: FieldName) => {
    const message = errors[field]?.message;
    if (!message) return undefined;
    const key = ERROR_KEYS.find((candidate) => candidate === message);
    return t(`errors.${key ?? "choose"}`);
  };
  const invalid = FIELDS.filter((field) => errors[field]);
  // Move focus to the summary after each failed submit. submitCount changes in
  // the same render that first shows the summary.
  useEffect(() => {
    if (submitCount > 0) summaryRef.current?.focus();
  }, [submitCount]);

  const submit = (lead: Lead) => {
    if (lead.website) return;
    if (enabled) {
      mutation.mutate(lead);
      return;
    }
    // Nothing is sent. Offer the same details as an email instead.
    const body = FIELDS.filter((field) => field !== "consent")
      .map((field) => {
        const value =
          field === "role"
            ? t(`roles.${lead.role}`)
            : field === "size"
              ? t(`sizes.${lead.size}`)
              : String(lead[field]);
        return `${t(`labels.${field}`)}: ${value}`;
      })
      .join("\n");
    setUnsent(
      `mailto:${siteConfig.contact.hello}?subject=${encodeURIComponent(t("subject"))}&body=${encodeURIComponent(body)}`,
    );
  };

  const controlProps = (field: FieldName) => ({
    id: `lead-${field}`,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `lead-${field}-error` : undefined,
  });

  const fieldProps = (field: FieldName, optional = false) => ({
    id: `lead-${field}`,
    label: t(`labels.${field}`),
    note: optional ? t("optional") : t("required"),
    error: errorFor(field),
  });

  if (mutation.isSuccess) {
    return (
      <p role="status" className="border-success border-s-4 ps-4 text-lg">
        {t("success")}
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit, () => setUnsent(null))}
      className="flex flex-col gap-5"
    >
      {!enabled ? (
        <p className="bg-muted rounded-md p-4">{t("emailOnly")}</p>
      ) : null}

      {submitCount > 0 && invalid.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="border-danger rounded-md border-2 p-4"
        >
          <h3 className="font-semibold">
            {t("summary", { count: invalid.length })}
          </h3>
          <ul>
            {invalid.map((field) => (
              <li key={field}>
                <a
                  href={`#lead-${field}`}
                  className="text-danger inline-flex min-h-11 items-center underline"
                >
                  {t(`labels.${field}`)}: {errorFor(field)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        {TEXT_FIELDS.map((field) => (
          <Field key={field.name} {...fieldProps(field.name)}>
            <input
              type={field.type}
              autoComplete={field.autoComplete}
              dir={field.type === "tel" ? "ltr" : "auto"}
              className={cn(
                CONTROL_CLASS,
                field.type === "tel" && "rtl:text-end",
              )}
              {...controlProps(field.name)}
              {...register(field.name)}
            />
          </Field>
        ))}
        <Field {...fieldProps("role")}>
          <select
            className={CONTROL_CLASS}
            defaultValue=""
            {...controlProps("role")}
            {...register("role")}
          >
            <option value="" disabled>
              {t("select")}
            </option>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {t(`roles.${role}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field {...fieldProps("size")}>
          <select
            className={CONTROL_CLASS}
            defaultValue=""
            {...controlProps("size")}
            {...register("size")}
          >
            <option value="" disabled>
              {t("select")}
            </option>
            {SIZES.map((size) => (
              <option key={size} value={size}>
                {t(`sizes.${size}`)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field {...fieldProps("message", true)}>
        <textarea
          rows={4}
          dir="auto"
          className={CONTROL_CLASS}
          {...controlProps("message")}
          {...register("message")}
        />
      </Field>

      <div className="flex flex-col gap-1">
        <label className="flex min-h-11 items-start gap-3">
          <input
            type="checkbox"
            className="accent-primary mt-1 size-5 shrink-0"
            {...controlProps("consent")}
            {...register("consent")}
          />
          <span>{t("consent", { name: siteConfig.name })}</span>
        </label>
        <Link
          href="/privacy"
          className="inline-flex min-h-11 items-center self-start underline underline-offset-4"
        >
          {t("privacyLink")}
        </Link>
        {errors.consent ? (
          <p id="lead-consent-error" className="text-danger font-medium">
            {errorFor("consent")}
          </p>
        ) : null}
      </div>

      <div aria-hidden="true" className="hidden">
        <input tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <Button
        type="submit"
        size="touch"
        className="self-start"
        disabled={mutation.isPending}
      >
        {mutation.isPending ? t("sending") : enabled ? t("send") : t("prepare")}
      </Button>

      <div aria-live="polite">
        {mutation.isError ? (
          <p className="text-danger font-medium">{t("failed")}</p>
        ) : null}
        {unsent ? (
          <div className="border-warning flex flex-col items-start gap-2 border-s-4 ps-4">
            <p className="font-medium">{t("notSent")}</p>
            <a
              href={unsent}
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              {t("openEmail")}
            </a>
          </div>
        ) : null}
      </div>
    </form>
  );
}
