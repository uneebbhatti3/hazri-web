"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { LoginInput } from "../schemas/login.schema";
import { login } from "../services/auth.service";

import { authKeys } from "./keys";

// Hooks wrap services with TanStack Query and own cache invalidation.
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginInput) => login(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: authKeys.session() }),
  });
}
