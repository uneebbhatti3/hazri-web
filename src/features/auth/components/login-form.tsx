"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "@/i18n/navigation";

import { useLoginForm } from "../hooks/use-login-form";

import { GoogleButton } from "./google-button";

/** shadcn login-02 block. State and submit live in useLoginForm. */
export function LoginForm() {
  const t = useTranslations("Auth");
  const {
    formData,
    errors,
    formError,
    isPending,
    canSubmit,
    handleOnChange,
    handleOnSubmit,
  } = useLoginForm();

  return (
    <form noValidate onSubmit={handleOnSubmit} className="flex flex-col gap-6">
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">{t("loginTitle")}</h1>
          <p className="text-muted-foreground text-sm text-balance">
            {t("loginDescription")}
          </p>
        </div>
        <Field data-invalid={errors.email}>
          <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            dir="ltr"
            value={formData.email}
            onChange={handleOnChange}
            aria-invalid={errors.email}
          />
          {errors.email ? (
            <FieldError>{t("errors.invalidEmail")}</FieldError>
          ) : null}
        </Field>
        <Field data-invalid={errors.password}>
          <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleOnChange}
            aria-invalid={errors.password}
          />
          {errors.password ? (
            <FieldError>{t("errors.passwordRequired")}</FieldError>
          ) : null}
        </Field>
        {formError ? <FieldError>{t(`errors.${formError}`)}</FieldError> : null}
        <Field>
          <Button type="submit" disabled={!canSubmit}>
            {isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("loggingIn")}
              </>
            ) : (
              t("login")
            )}
          </Button>
        </Field>
        <FieldSeparator>{t("orContinue")}</FieldSeparator>
        <Field>
          <GoogleButton />
          <FieldDescription className="text-center">
            {t("noAccount")}{" "}
            <Link href="/signup" className="underline underline-offset-4">
              {t("signup")}
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
