"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";

import type { LoginInput } from "../schemas/login.schema";
import type { SignupInput } from "../schemas/signup.schema";
import {
  getGoogleSignInUrl,
  signIn,
  signOut,
  signUp,
} from "../services/auth.service";

import { authKeys } from "./keys";

/** On success the session cookie is set: refresh and go to the app. */
function useEnterApp() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: authKeys.session() });
    router.replace("/dashboard");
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
  const onSuccess = useEnterApp();
  return useMutation({
    mutationFn: (input: SignupInput) => signUp(input),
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
