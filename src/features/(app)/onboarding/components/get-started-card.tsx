import { cookies } from "next/headers";

import { can, currentRoleId } from "@/config/permissions";
import { getStarted } from "@/lib/mock/onboarding";

import { DISMISS_COOKIE } from "../lib/params";

import { GetStartedView } from "./get-started-view";

/**
 * The owner's "Get started" card. Derived from the school's data, never from stored flags. It is gone once
 * everything is done or the owner puts it away. Only the owner has school.setup, so no other role sees it.
 */
export async function GetStarted() {
  if (!can("school.setup")) return null;
  if ((await cookies()).get(DISMISS_COOKIE)) return null;
  const list = await getStarted(currentRoleId);
  if (!list || list.done === list.total) return null;
  return <GetStartedView list={list} />;
}
