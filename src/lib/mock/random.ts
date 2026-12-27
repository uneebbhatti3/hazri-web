// Small deterministic helpers: the same numbers on every server and in the browser.

/** Deterministic number in [0, 1) from integer seeds. */
export function rand(...seeds: number[]) {
  let h = 2166136261;
  for (const s of seeds) {
    h ^= s;
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export const pad = (n: number, width = 2) => String(n).padStart(width, "0");
export const isoDate = (y: number, m: number, d: number) =>
  `${y}-${pad(m)}-${pad(d)}`;
