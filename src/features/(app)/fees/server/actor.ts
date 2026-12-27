import { can, mockSession } from "@/config/permissions";
import type { Actor } from "@/lib/mock/fees-shared";
import { getSchool } from "@/lib/mock/school";

/** Who is acting, for the data layer's permission and parent-scope checks. Server only. */
export function getActor(): Actor {
  const school = getSchool();
  const phone = school.students.find(
    (s) => s.id === mockSession.studentId,
  )?.guardianPhone;
  return {
    role: mockSession.role,
    // shortcut: the session carries no staff id yet, so payments are recorded by the first accountant. Read it from the session once the API returns it.
    staffId: "a-01",
    studentIds:
      mockSession.role === "parent"
        ? school.students
            .filter((s) => s.guardianPhone === phone)
            .map((s) => s.id)
        : null,
    can: (permission) => can(permission),
  };
}
