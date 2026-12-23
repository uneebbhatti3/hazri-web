// The one place the notices UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-notices.md).
export {
  createNoticeAction as createNotice,
  deleteNoticeAction as deleteNotice,
  duplicateNoticeAction as duplicateNotice,
  estimateReachAction as estimateReach,
  exportNotYetReadAction as exportNotYetRead,
  exportNoticesAction as exportNotices,
  getBoardAction as getBoard,
  getHistoryAction as getHistory,
  getLetterheadAction as getLetterhead,
  getNoticeAction as getNotice,
  getReadStatusAction as getReadStatus,
  getSectionOptionsAction as getSectionOptions,
  getTemplatesAction as getTemplates,
  listNotYetReadAction as listNotYetRead,
  markAllReadAction as markAllRead,
  markReadAction as markRead,
  publishNowAction as publishNow,
  unpublishAction as unpublish,
  updateNoticeAction as updateNotice,
} from "../server/actions";
