// The one place the exams UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-exams.md).
import {
  addPaperAction,
  autoFillAction,
  createExamAction,
  deleteExamAction,
  exportAction,
  marksSheetAction,
  printAction,
  publishAction,
  publishCheckAction,
  removePaperAction,
  reportCardAction,
  saveMarksAction,
  saveRemarkAction,
  unpublishAction,
  updateExamAction,
  updatePaperAction,
} from "../server/actions";

export const createExam = createExamAction;
export const updateExam = updateExamAction;
export const deleteExam = deleteExamAction;
export const addPaper = addPaperAction;
export const updatePaper = updatePaperAction;
export const removePaper = removePaperAction;
export const autoFill = autoFillAction;
export const saveMarks = saveMarksAction;
export const saveRemark = saveRemarkAction;
export const publish = publishAction;
export const unpublish = unpublishAction;
export const marksSheet = marksSheetAction;
export const reportCard = reportCardAction;
export const publishCheck = publishCheckAction;
export const exportCsv = exportAction;
export const print = printAction;
