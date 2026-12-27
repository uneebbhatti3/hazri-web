// The one place the onboarding UI talks to the backend. Today that is the mock adapter behind server
// actions; the API client replaces it (docs/mock-contract-onboarding.md).
export {
  completeAction as complete,
  dismissStartedAction as dismissStarted,
  saveStepAction as saveStep,
} from "../server/actions";
