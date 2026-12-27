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

import { useSignupForm } from "../hooks/use-signup-form";

import { GoogleButton } from "./google-button";

/** shadcn signup-02 block. State and submit live in useSignupForm. */
export function SignupForm() {
  const t = useTranslations("Auth");
  const {
    formData,
    errors,
    formError,
    isPending,
    canSubmit,
    handleOnChange,
    handleOnSubmit,
  } = useSignupForm();

  return (
    <form noValidate onSubmit={handleOnSubmit} className="flex flex-col gap-6">
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">{t("signupTitle")}</h1>
          <p className="text-muted-foreground text-sm text-balance">
            {t("signupDescription")}
          </p>
        </div>
        <Field data-invalid={errors.name}>
          <FieldLabel htmlFor="name">{t("name")}</FieldLabel>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            value={formData.name}
            onChange={handleOnChange}
            aria-invalid={errors.name}
          />
          {errors.name ? (
            <FieldError>{t("errors.nameRequired")}</FieldError>
          ) : null}
        </Field>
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
            autoComplete="new-password"
            value={formData.password}
            onChange={handleOnChange}
            aria-invalid={errors.password}
          />
          {errors.password ? (
            <FieldError>{t("errors.passwordLength")}</FieldError>
          ) : (
            <FieldDescription>{t("passwordHint")}</FieldDescription>
          )}
        </Field>
        {formError ? <FieldError>{t(`errors.${formError}`)}</FieldError> : null}
        <Field>
          <Button type="submit" disabled={!canSubmit}>
            {isPending ? (
              <>
                <Spinner aria-hidden="true" />
                {t("creating")}
              </>
            ) : (
              t("createAccount")
            )}
          </Button>
        </Field>
        <FieldSeparator>{t("orContinue")}</FieldSeparator>
        <Field>
          <GoogleButton />
          <FieldDescription className="text-center">
            {t("haveAccount")}{" "}
            <Link href="/login" className="underline underline-offset-4">
              {t("login")}
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
