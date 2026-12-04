import { apiClient } from "@/lib/api/client";

import type { LoginInput } from "../schemas/login.schema";
import type { SessionUser } from "../types";

// Services only call the API. No React, no caching, no UI concerns.
export async function login(input: LoginInput): Promise<SessionUser> {
  const { data } = await apiClient.post<SessionUser>("/auth/login", input);
  return data;
}
