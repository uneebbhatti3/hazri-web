/** Fictional sample school for the principal and parent previews. */
export const SAMPLE_CLASSES = [
  { name: "3-A", present: 31, total: 33 },
  { name: "4-B", present: 28, total: 34 },
  { name: "5-A", present: 36, total: 38 },
  { name: "6-A", present: null, total: 35 },
] as const;

export const SAMPLE_DUES = { students: 14, paisa: 6_325_000 } as const;
