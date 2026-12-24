"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type { LoginInput } from "../schemas/login.schema";
import type { SignupInput } from "../schemas/signup.schema";
import { startSchoolAction } from "../server/start-school";
import {
  getGoogleSignInUrl,
  signIn,
  signOut,
  signUp,
} from "../services/auth.service";

import { authKeys } from "./keys";

/** On success the session cookie is set: refresh and go to the app. */
function useEnterApp(to: "/dashboard" | "/onboarding" = "/dashboard") {
  const router = useRouter();
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: authKeys.session() });
    router.replace(to);
    router.refresh();
  };
}

export function useLogin() {
  const onSuccess = useEnterApp();
  return useMutation({
    mutationFn: (input: LoginInput) => signIn(input),
    onSuccess,
  });
}

export function useSignup() {
  // A new account is a new school: it sets itself up first.
  const onSuccess = useEnterApp("/onboarding");
  return useMutation({
    mutationFn: async (input: SignupInput) => {
      await signUp(input);
      await startSchoolAction();
    },
    onSuccess,
  });
}

/** Google signs up new users and signs in existing ones. */
export function useGoogleSignIn() {
  return useMutation({
    mutationFn: (urls: { callbackURL: string; errorCallbackURL: string }) =>
      getGoogleSignInUrl(urls),
    onSuccess: (url) => window.location.assign(url),
  });
}

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.all });
      router.replace("/login");
      router.refresh();
    },
  });
}
