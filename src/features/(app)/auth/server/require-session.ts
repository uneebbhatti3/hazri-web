import { headers } from "next/headers";

import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

import { getSession } from "../services/auth.service";
import type { SessionUser } from "../types";

/** Server guard for app pages: no session, go to /login. */
export async function requireSession(locale: Locale): Promise<SessionUser> {
  const cookie = (await headers()).get("cookie") ?? "";
  const session = await getSession(cookie);
  if (!session) return redirect({ href: "/login", locale });
  return session.user;
}
