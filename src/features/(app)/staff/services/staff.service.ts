// The one place the staff UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-staff.md).
export {
  addStaffAction as addStaff,
  cancelLeaveAction as cancelLeave,
  decideLeaveAction as decideLeave,
  endEmploymentAction as endEmployment,
  exportStaffAction as exportStaff,
  getBalancesAction as getBalances,
  getEndImpactAction as getEndImpact,
  getLeaveRequestAction as getLeaveRequest,
  getMarkSheetAction as getMarkSheet,
  getMemberAction as getMember,
  getStaffOptionsAction as getStaffOptions,
  recordLeaveAction as recordLeave,
  saveAttendanceAction as saveAttendance,
  updateStaffAction as updateStaff,
} from "../server/actions";
