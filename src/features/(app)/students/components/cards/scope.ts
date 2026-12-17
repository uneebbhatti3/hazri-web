import { mockSession } from "@/config/permissions";
import type { Scope } from "@/lib/mock/students-shared";

/** Who is looking, for the mock client's role scoping. */
export const scope: Scope = {
  role: mockSession.role,
  teacherId: mockSession.teacherId,
};
