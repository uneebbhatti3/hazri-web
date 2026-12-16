import { TimetablePage } from "@/features/(app)/timetable";

export default function Page({
  searchParams,
}: PageProps<"/[locale]/timetable">) {
  return <TimetablePage searchParams={searchParams} />;
}
