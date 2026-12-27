// The one place the classes UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-classes.md).
import {
  assignTeacherAction,
  createClassAction,
  createSectionAction,
  deleteClassAction,
  deleteSectionAction,
  getFormOptionsAction,
  updateClassAction,
  updateSectionAction,
} from "../server/actions";

export const createClass = createClassAction;
export const updateClass = updateClassAction;
export const deleteClass = deleteClassAction;
export const createSection = createSectionAction;
export const updateSection = updateSectionAction;
export const deleteSection = deleteSectionAction;
export const assignTeacher = assignTeacherAction;
export const getFormOptions = getFormOptionsAction;
