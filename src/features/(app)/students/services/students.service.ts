// The one place the students UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-students.md).
export {
  admitStudentAction as admitStudent,
  changeSectionAction as changeSection,
  exportStudentsAction as exportStudents,
  findDuplicateAction as findDuplicate,
  findGuardianAction as findGuardian,
  getNextRollAction as getNextRoll,
  getRowsAction as getRows,
  getSectionOptionsAction as getSectionOptions,
  getStudentAction as getStudent,
  revealSensitiveAction as revealSensitive,
  updateStudentAction as updateStudent,
  withdrawStudentAction as withdrawStudent,
} from "../server/actions";
