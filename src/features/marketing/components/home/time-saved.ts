/** Inputs for the time-saved calculator. */
export type SchoolNumbers = {
  classes: number;
  students: number;
  /** Minutes a paper roll call takes for one class. */
  minutes: number;
  days: number;
};

// On Hazri the teacher taps only the exceptions: about 2 seconds a student,
// and never less than a minute a class.
const SECONDS_PER_STUDENT = 2;
const MIN_HAZRI_MINUTES = 1;

export function hazriMinutes(students: number) {
  return Math.max(MIN_HAZRI_MINUTES, (students * SECONDS_PER_STUDENT) / 60);
}

/** Minutes saved per class on one school day. */
export function minutesSavedPerClass({ students, minutes }: SchoolNumbers) {
  return Math.max(0, minutes - hazriMinutes(students));
}

/** Hours saved across the school in a month. */
export function hoursSavedPerMonth(numbers: SchoolNumbers) {
  return (minutesSavedPerClass(numbers) * numbers.classes * numbers.days) / 60;
}
