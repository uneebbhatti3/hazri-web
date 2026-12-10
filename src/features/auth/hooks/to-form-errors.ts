import { flattenError, type ZodError } from "zod";

import type { FormErrors } from "../types";

/** Marks every field that has a Zod issue. */
export function toFormErrors<T>(error: ZodError<T>): FormErrors<T> {
  const fields: Partial<Record<keyof T, string[]>> =
    flattenError(error).fieldErrors;
  const errors: FormErrors<T> = {};
  for (const key of Object.keys(fields) as (keyof T)[]) errors[key] = true;
  return errors;
}
