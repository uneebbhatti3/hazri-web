import { StudentsPage } from "@/features/(app)/students";

export default function Page({
  searchParams,
}: PageProps<"/[locale]/students">) {
  return <StudentsPage searchParams={searchParams} />;
}
