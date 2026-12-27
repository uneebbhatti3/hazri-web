/**
 * Development only: reads wait MOCK_LATENCY ms (300 by default), and MOCK_SCENARIO=loading|error|empty
 * puts every part of an exams page in that state, for checking skeletons, error states and empty states.
 */
export async function simulate(): Promise<"empty" | null> {
  if (process.env.NODE_ENV !== "development") return null;
  const scenario = process.env.MOCK_SCENARIO;
  const ms = Number(process.env.MOCK_LATENCY ?? 300);
  const wait = scenario === "loading" ? 30_000 : ms;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  if (scenario === "error") throw new Error("Simulated error");
  return scenario === "empty" ? "empty" : null;
}
