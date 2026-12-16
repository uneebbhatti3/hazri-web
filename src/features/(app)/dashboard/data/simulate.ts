// Dev only: force a card into a state to see its skeleton, error or empty design.
// Set a card to "loading", "error" or "empty" below, or remove the line to show real data.
// To put every card in one state at once, start the dev server with
// DASHBOARD_SIMULATE=loading (or error, or empty); a card set below still wins.
// Ignored outside `next dev`.
type State = "loading" | "error" | "empty";

type CardKey =
  | "hero"
  | "statCards"
  | "feeCollection"
  | "feeDues"
  | "attendanceTrend"
  | "classAttendance"
  | "notices"
  | "exams"
  | "calendar"
  | "needsAttention"
  | "payments"
  | "staffToday"
  | "notifications";

const SIMULATE: Partial<Record<CardKey, State>> = {};

const LOADING_MS = 30_000;

/** Call first in a card. Holds it back, throws, or returns true when it should show its empty state. */
export async function simulate(card: CardKey) {
  if (process.env.NODE_ENV !== "development") return false;
  const state =
    SIMULATE[card] ?? (process.env.DASHBOARD_SIMULATE as State | undefined);
  if (state === "loading") {
    await new Promise((resolve) => setTimeout(resolve, LOADING_MS));
  }
  if (state === "error") throw new Error(`Simulated error in ${card}`);
  return state === "empty";
}
