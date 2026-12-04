import { Calendar, Clock } from "lucide-react";

import { AbsentMark, Tick } from "@/components/shared/tick";
import { cn } from "@/lib/utils";

import type { AttendanceStatus } from "../fixtures/register";

export const STATUS_TONE: Record<AttendanceStatus, string> = {
  present: "text-success",
  absent: "text-danger",
  late: "text-warning",
  leave: "text-info",
};

/** Each status has its own shape as well as its own colour. */
export function StatusMark({
  status,
  className,
}: {
  status: AttendanceStatus;
  className?: string;
}) {
  const classes = cn("size-4 shrink-0", STATUS_TONE[status], className);
  if (status === "present") return <Tick className={classes} />;
  if (status === "absent") return <AbsentMark className={classes} />;
  const Icon = status === "late" ? Clock : Calendar;
  return <Icon aria-hidden="true" className={classes} />;
}
