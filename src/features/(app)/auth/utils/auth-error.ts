import { isAxiosError } from "axios";

export type AuthErrorKey =
  | "exists"
  | "invalidCredentials"
  | "passwordLength"
  | "invalidEmail"
  | "generic";

const CODES: Record<string, AuthErrorKey> = {
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "exists",
  USER_ALREADY_EXISTS: "exists",
  INVALID_EMAIL_OR_PASSWORD: "invalidCredentials",
  PASSWORD_TOO_SHORT: "passwordLength",
  PASSWORD_TOO_LONG: "passwordLength",
  INVALID_EMAIL: "invalidEmail",
};

/** Maps a better-auth error ({ code, message }) to a message key. */
export function authErrorKey(error: unknown): AuthErrorKey {
  if (!isAxiosError(error)) return "generic";
  const body: unknown = error.response?.data;
  const code =
    typeof body === "object" && body !== null && "code" in body
      ? body.code
      : undefined;
  return (typeof code === "string" && CODES[code]) || "generic";
}
