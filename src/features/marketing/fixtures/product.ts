/** Data for the product screens. Names and labels live in the "Product" messages. */

export const DASHBOARD = {
  attendancePct: 94.2,
  collectedRupees: 1_840_000,
  pendingRupees: 310_000,
  staff: { present: 41, total: 43 },
  // Today's attendance by class, in percent. The selected bar is highlighted.
  classes: [
    { name: "1-A", pct: 96 },
    { name: "2-A", pct: 91 },
    { name: "3-B", pct: 97 },
    { name: "4-A", pct: 89 },
    { name: "5-A", pct: 94 },
    { name: "6-B", pct: 98 },
    { name: "7-A", pct: 92 },
    { name: "8-A", pct: 95 },
  ],
  selectedClass: "6-B",
  payments: [
    {
      id: "ayaan",
      className: "7-A",
      rupees: 4_500,
      method: "cash",
      time: "09:12",
    },
    {
      id: "mahnoor",
      className: "3-B",
      rupees: 6_200,
      method: "bank",
      time: "08:55",
    },
    {
      id: "hassan",
      className: "8-A",
      rupees: 5_100,
      method: "cash",
      time: "08:41",
    },
    {
      id: "fatima",
      className: "1-A",
      rupees: 3_800,
      method: "cash",
      time: "08:20",
    },
  ],
} as const;

export const NOTICE_IDS = ["n1", "n2", "n3", "n4"] as const;

/** How many parents have read each notice. */
export const NOTICE_READS = { n1: 212, n2: 186, n3: 41, n4: 230 } as const;

export const RECEIPT = {
  className: "5-A",
  lines: [
    { id: "tuition", rupees: 8_500 },
    { id: "computer", rupees: 600 },
    { id: "sibling", rupees: -910 },
  ],
} as const;

export const PARENT = {
  month: { present: 18, total: 20 },
  dueRupees: 8_190,
  receipts: [
    { month: "apr", rupees: 8_190 },
    { month: "mar", rupees: 8_190 },
  ],
} as const;

export const EXAM = {
  max: 100,
  subjects: [
    { id: "english", marks: 84 },
    { id: "urdu", marks: 88 },
    { id: "maths", marks: 92 },
    { id: "science", marks: 79 },
    { id: "islamiyat", marks: 90 },
    { id: "social", marks: 81 },
  ],
  grade: "A",
} as const;

type Subject =
  | "english"
  | "urdu"
  | "maths"
  | "science"
  | "islamiyat"
  | "social"
  | "computer"
  | "art"
  | "games";

export const TIMETABLE = {
  days: ["mon", "tue", "wed", "thu", "fri"] as const,
  times: ["8:00", "8:40", "9:20", "10:30", "11:10"] as const,
  // One row per period, one column per day.
  grid: [
    ["english", "maths", "english", "maths", "english"],
    ["maths", "urdu", "science", "urdu", "maths"],
    ["urdu", "science", "maths", "science", "islamiyat"],
    ["science", "computer", "islamiyat", "english", "art"],
    ["islamiyat", "social", "games", "social", "urdu"],
  ] as const satisfies readonly (readonly Subject[])[],
  // Thursday, third period.
  now: { day: 3, period: 2 },
} as const;

/** Students page: the admissions list. Guardian names live in "Product.directory". */
export const STUDENTS = [
  { id: "zara", admission: "2026-118", className: "5-A", guardian: "g1" },
  { id: "ayaan", admission: "2026-097", className: "7-A", guardian: "g2" },
  { id: "mahnoor", admission: "2026-142", className: "3-B", guardian: "g3" },
  { id: "hassan", admission: "2025-311", className: "8-A", guardian: "g4" },
] as const;

/** Staff and their roles. */
export const STAFF = [
  { id: "ayesha", role: "principal" },
  { id: "imran", role: "accounts" },
  { id: "sana", role: "teacher" },
  { id: "bilal", role: "teacher" },
] as const;

/** One teacher's periods for today; `now` marks the current period. */
export const TEACHER_DAY = [
  { time: "08:00", className: "5-A", subject: "maths" },
  { time: "08:40", className: "6-B", subject: "maths" },
  { time: "09:20", className: "8-A", subject: "computer", now: true },
  { time: "10:30", className: "7-A", subject: "maths" },
  { time: "11:10", className: "5-A", subject: "computer" },
] as const;
