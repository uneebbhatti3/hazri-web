/** Fictional sample data for design previews. Names live in the messages. */
export const ATTENDANCE_STATUSES = [
  "present",
  "absent",
  "late",
  "leave",
] as const;

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const SAMPLE_STUDENTS = [
  { id: "s1", roll: 1 },
  { id: "s2", roll: 2 },
  { id: "s3", roll: 3 },
  { id: "s4", roll: 4 },
  { id: "s5", roll: 5 },
  { id: "s6", roll: 6 },
  { id: "s7", roll: 7 },
  { id: "s8", roll: 8 },
] as const;

export type StudentId = (typeof SAMPLE_STUDENTS)[number]["id"];

export type Marks = Record<StudentId, AttendanceStatus>;

export const ALL_PRESENT: Marks = {
  s1: "present",
  s2: "present",
  s3: "present",
  s4: "present",
  s5: "present",
  s6: "present",
  s7: "present",
  s8: "present",
};

export const INITIAL_MARKS: Marks = { ...ALL_PRESENT, s4: "absent" };
