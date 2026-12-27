"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import useFormHandler from "@/hooks/use-form-handler";
import type { HandleOnSubmit } from "@/types/form-types";

import { loginSchema } from "../schemas/login.schema";
import type { FormErrors, LoginFormData } from "../types";
import { authErrorKey, type AuthErrorKey } from "../utils/auth-error";

import { toFormErrors } from "./to-form-errors";
import { useLogin } from "./use-auth";

/** Everything the login form needs: state, validation, submit. */
export function useLoginForm() {
  const login = useLogin();
  // Google sends the user back with ?error=<code> on failure.
  const googleError = useSearchParams().get("error");
  const { formData, handleOnChange } = useFormHandler<LoginFormData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors<LoginFormData>>({});

  const handleOnSubmit = (e: HandleOnSubmit) => {
    e.preventDefault();
    const result = loginSchema.safeParse(formData);
    if (!result.success) return setErrors(toFormErrors(result.error));
    setErrors({});
    login.mutate(result.data);
  };

  const formError: AuthErrorKey | "google" | null = login.isError
    ? authErrorKey(login.error)
    : googleError
      ? "google"
      : null;

  return {
    formData,
    errors,
    formError,
    isPending: login.isPending,
    // Disabled while sending or while any field is empty.
    canSubmit: !login.isPending && !!formData.email && !!formData.password,
    handleOnChange,
    handleOnSubmit,
  };
}
