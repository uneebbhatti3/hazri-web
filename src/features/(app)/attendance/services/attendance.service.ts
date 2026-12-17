// The one place the attendance UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-attendance.md).
export {
  correctRecordAction as correctRecord,
  getRegisterAction as getRegister,
  getRosterAction as getRoster,
  getSectionsAction as getSections,
  saveSectionAction as saveSection,
} from "../server/actions";
