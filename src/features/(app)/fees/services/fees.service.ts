// The one place the fees UI talks to the backend. Today that is the mock
// adapter behind server actions; the API client replaces it (docs/mock-contract-fees.md).
import {
  adjustChallanAction,
  cancelChallanAction,
  collectAction,
  generateChallansAction,
  openChallansAction,
  printAction,
  searchStudentsAction,
  voidReceiptAction,
} from "../server/actions";

export const collect = collectAction;
export const voidReceipt = voidReceiptAction;
export const adjustChallan = adjustChallanAction;
export const cancelChallan = cancelChallanAction;
export const generateChallans = generateChallansAction;
export const searchStudents = searchStudentsAction;
export const openChallans = openChallansAction;
export const print = printAction;
