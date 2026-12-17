import { AttendancePage } from "@/features/(app)/attendance";

export default function Page({
  searchParams,
}: PageProps<"/[locale]/attendance">) {
  return <AttendancePage searchParams={searchParams} />;
}
