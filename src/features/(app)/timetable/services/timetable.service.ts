// The one place the timetable UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-timetable.md).
export {
  assignSubstituteAction as assignSubstitute,
  clearSlotAction as clearSlot,
  editSlotAction as editSlot,
  getBellScheduleAction as getBellSchedule,
  getSlotOptionsAction as getSlotOptions,
  getSuggestionsAction as getSuggestions,
  removeSubstituteAction as removeSubstitute,
  updateBellScheduleAction as updateBellSchedule,
} from "../server/actions";
