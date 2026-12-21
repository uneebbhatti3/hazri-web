import { can, mockSession } from "@/config/permissions";
import type { Actor } from "@/lib/mock/exams-shared";
import { getSchool } from "@/lib/mock/school";

/** Who is acting, for the data layer's permission and own-children checks. Server only. */
export function getActor(): Actor {
  const school = getSchool();
  const role = mockSession.role;
  let studentIds: string[] | null = null;
  if (role === "student") studentIds = [mockSession.studentId];
  if (role === "parent") {
    const phone = school.students.find(
      (s) => s.id === mockSession.studentId,
    )?.guardianPhone;
    studentIds = school.students
      .filter((s) => s.guardianPhone === phone)
      .map((s) => s.id);
  }
  return {
    role,
    // shortcut: the session carries no staff id yet, so a teacher is the mock session's teacher. Read it from the session once the API returns it.
    staffId: role === "teacher" ? mockSession.teacherId : "",
    studentIds,
    can: (permission) => can(permission),
  };
}
