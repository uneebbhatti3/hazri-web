// What the current session may do, resolved once per request.
import { cache } from "react";

import { currentRoleId } from "../../config/permissions.ts";

import { store } from "./roles-store.ts";

export const sessionAccess = cache(() => {
  const s = store();
  const role = s.roles.get(currentRoleId);
  return {
    granted: [...(s.perms.get(currentRoleId) ?? [])],
    /** Only custom roles carry a name of their own. */
    roleName: role?.kind === "custom" ? role.name : null,
  };
});
