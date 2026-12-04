"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { useSubmitLead } from "../hooks/use-submit-lead";
import { LEAD_ROLES, leadSchema, type LeadInput } from "../schemas/lead.schema";

const INPUT =
  "bg-background min-h-12 w-full rounded-lg border px-4 py-2.5 text-base outline-none transition-shadow focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 aria-invalid:border-danger";

function Field({
  label,
  error,
  optional,
  children,
  className,
  htmlFor,
  errorId,
}: {
  label: string;
  error?: string;
  optional?: string;
  children: ReactNode;
  className?: string;
  htmlFor: string;
  errorId: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
        {optional ? (
          <span className="text-muted-foreground font-normal">
            {" "}
            ({optional})
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="text-danger text-sm">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Book a demo: the lead form. Sends to the API through useSubmitLead. */
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const id = useId();
  const params = useSearchParams();
  const submit = useSubmitLead();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: "",
      school: "",
      role: "principal",
      city: "",
      email: params.get("email") ?? "",
      phone: "",
      students: "",
      message: "",
    },
  });

  if (submit.isSuccess) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 py-16 text-center"
      >
        <CheckCircle2 aria-hidden="true" className="text-success size-14" />
        <h2 className="text-2xl font-semibold">{t("sentTitle")}</h2>
        <p className="text-muted-foreground max-w-sm">{t("sentBody")}</p>
      </div>
    );
  }

  const field = (name: keyof LeadInput) => ({
    id: `${id}-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    ...register(name),
  });
  const props = (name: keyof LeadInput, optional = false) => ({
    label: t(`fields.${name}`),
    optional: optional ? t("optional") : undefined,
    error: errors[name] ? t(`errors.${name}`) : undefined,
    htmlFor: `${id}-${name}`,
    errorId: `${id}-${name}-error`,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => submit.mutate(values))}
      className="grid gap-5 sm:grid-cols-2"
    >
      <Field {...props("name")}>
        <input {...field("name")} autoComplete="name" className={INPUT} />
      </Field>
      <Field {...props("school")}>
        <input
          {...field("school")}
          autoComplete="organization"
          className={INPUT}
        />
      </Field>
      <Field {...props("role")}>
        <select {...field("role")} className={INPUT}>
          {LEAD_ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`roles.${role}`)}
            </option>
          ))}
        </select>
      </Field>
      <Field {...props("city", true)}>
        <input
          {...field("city")}
          autoComplete="address-level2"
          className={INPUT}
        />
      </Field>
      <Field {...props("email")}>
        <input
          {...field("email")}
          type="email"
          autoComplete="email"
          dir="ltr"
          className={INPUT}
        />
      </Field>
      <Field {...props("phone", true)}>
        <input
          {...field("phone")}
          type="tel"
          autoComplete="tel"
          dir="ltr"
          className={INPUT}
        />
      </Field>
      <Field {...props("students", true)} className="sm:col-span-2">
        <input {...field("students")} inputMode="numeric" className={INPUT} />
      </Field>
      <Field {...props("message", true)} className="sm:col-span-2">
        <textarea
          {...field("message")}
          rows={4}
          className={cn(INPUT, "resize-y")}
        />
      </Field>
      {submit.isError ? (
        <p
          role="alert"
          className="bg-danger/10 text-danger rounded-lg p-4 text-sm sm:col-span-2"
        >
          {t("failed", { email: siteConfig.contact.hello })}
        </p>
      ) : null}
      <Button
        type="submit"
        size="touch"
        disabled={submit.isPending}
        className="sm:col-span-2"
      >
        {submit.isPending ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
