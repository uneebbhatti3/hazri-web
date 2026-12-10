"use client";

import { useState } from "react";

import useFormHandler from "@/hooks/use-form-handler";
import type { HandleOnSubmit } from "@/types/form-types";

import { signupSchema } from "../schemas/signup.schema";
import type { FormErrors, SignupFormData } from "../types";
import { authErrorKey } from "../utils/auth-error";

import { toFormErrors } from "./to-form-errors";
import { useSignup } from "./use-auth";

/** Everything the signup form needs: state, validation, submit. */
export function useSignupForm() {
  const signup = useSignup();
  const { formData, handleOnChange } = useFormHandler<SignupFormData>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors<SignupFormData>>({});

  const handleOnSubmit = (e: HandleOnSubmit) => {
    e.preventDefault();
    const result = signupSchema.safeParse(formData);
    if (!result.success) return setErrors(toFormErrors(result.error));
    setErrors({});
    signup.mutate(result.data);
  };

  return {
    formData,
    errors,
    formError: signup.isError ? authErrorKey(signup.error) : null,
    isPending: signup.isPending,
    // Disabled while sending or while any field is empty.
    canSubmit:
      !signup.isPending &&
      !!formData.name &&
      !!formData.email &&
      !!formData.password,
    handleOnChange,
    handleOnSubmit,
  };
}
