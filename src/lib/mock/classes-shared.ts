// Constants and types the classes page shares with the browser. No school data here.

/** A section at or above this share of its seats is near full. */
export const NEAR_FULL = 0.9;
export const MAX_CAPACITY = 120;
export const WINGS = ["primary", "middle", "secondary"] as const;
export type Wing = (typeof WINGS)[number];
export type SectionStatus = "over" | "full" | "near" | "available";
export const STATUS_FILTERS = [
  "all",
  "noTeacher",
  "over",
  "nearFull",
  "notMarked",
] as const;
export const SORTS = ["order", "strength", "attendance", "fees"] as const;

export type ClassRoom = { id: string; name: string; wing: Wing; order: number };
export type Teacher = { id: string; name: string };

export type Filters = {
  q: string;
  wing: Wing | "all";
  status: (typeof STATUS_FILTERS)[number];
  sort: (typeof SORTS)[number];
};
export const DEFAULT_FILTERS: Filters = {
  q: "",
  wing: "all",
  status: "all",
  sort: "order",
};

/** Who is looking: owners and principals see everything, a teacher only their own sections. */
export type Scope = {
  role: "owner" | "principal" | "teacher";
  teacherId: string;
};

export type SectionView = {
  id: string;
  classId: string;
  className: string;
  wing: Wing;
  name: string;
  /** "Class 7-A" */
  label: string;
  room: string;
  capacity: number;
  teacherId: string | null;
  teacherName: string | null;
  strength: number;
  boys: number;
  girls: number;
  status: SectionStatus;
  marked: boolean;
  present: number;
  /** Today's share present; null while not marked or empty. */
  attendanceRate: number | null;
  billedPaisa: number;
  collectedPaisa: number;
  /** Null when nothing is billed. */
  feeRate: number | null;
  duesStudents: number;
};

export type ClassGroup = ClassRoom & {
  sectionCount: number;
  students: number;
  capacity: number;
  rows: SectionView[];
};

export type MutationResult =
  | { ok: true; id: string }
  | {
      ok: false;
      error:
        | "duplicate"
        | "notFound"
        | "hasSections"
        | "hasStudents"
        | "teacherBusy";
      /** For teacherBusy: the section the teacher already leads. */
      detail?: string;
    };
