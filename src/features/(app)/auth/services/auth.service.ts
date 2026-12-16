import { apiClient } from "@/lib/api/client";

import type { LoginInput } from "../schemas/login.schema";
import type { SignupInput } from "../schemas/signup.schema";
import type { Session } from "../types";

// better-auth routes on hazri-api. The API sets an HttpOnly session cookie;
// apiClient sends it back with withCredentials.
export async function signIn(input: LoginInput): Promise<void> {
  await apiClient.post("/api/auth/sign-in/email", input);
}

export async function signUp(input: SignupInput): Promise<void> {
  await apiClient.post("/api/auth/sign-up/email", input);
}

/** Starts Google OAuth. Returns the Google URL to send the browser to. */
export async function getGoogleSignInUrl(urls: {
  callbackURL: string;
  errorCallbackURL: string;
}): Promise<string> {
  const { data } = await apiClient.post<{ url: string }>(
    "/api/auth/sign-in/social",
    { provider: "google", ...urls },
  );
  return data.url;
}

export async function signOut(): Promise<void> {
  await apiClient.post("/api/auth/sign-out", {});
}

/** Pass the incoming cookie header when calling from the server. */
export async function getSession(cookie?: string): Promise<Session> {
  const { data } = await apiClient.get<Session>("/api/auth/get-session", {
    headers: cookie === undefined ? undefined : { cookie },
  });
  return data;
}
