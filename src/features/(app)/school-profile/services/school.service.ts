// The one place the school profile UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-school.md).
export {
  getSectionAction as getSection,
  updateSectionAction as updateSection,
} from "../server/actions";
