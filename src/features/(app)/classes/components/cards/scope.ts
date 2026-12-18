import { mockSession } from "@/config/permissions";
import type { Scope } from "@/lib/mock/classes-shared";

/** Who is looking, for the mock client's role scoping. */
export const scope: Scope = {
  // Only these three roles see classes; any other gets the narrowest view.
  role:
    mockSession.role === "owner" || mockSession.role === "principal"
      ? mockSession.role
      : "teacher",
  teacherId: mockSession.teacherId,
};
