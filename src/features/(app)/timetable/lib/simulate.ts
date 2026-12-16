// Dev only: force a part of the page into a state to see its skeleton, error or
// empty design. Set a part to "loading", "error" or "empty" below, or remove its
// line to show real data. MOCK_SCENARIO=loading|error|empty puts every part in
// one state at once; a part set below still wins. Ignored outside `next dev`.
type Part = "strip" | "coverage" | "health" | "workload" | "board";
type State = "loading" | "error" | "empty";

const SIMULATE: Partial<Record<Part, State>> = {};

const LOADING_MS = 30_000;

/** Call first in a part. Holds it back, throws, or returns true when it should show its empty state. */
export async function simulate(part: Part) {
  if (process.env.NODE_ENV !== "development") return false;
  const state =
    SIMULATE[part] ?? (process.env.MOCK_SCENARIO as State | undefined);
  if (state === "loading") {
    await new Promise((resolve) => setTimeout(resolve, LOADING_MS));
  }
  if (state === "error") throw new Error(`Simulated error in ${part}`);
  return state === "empty";
}
