import { ExamPage } from "@/features/(app)/exams";

export default function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/exams/[id]">) {
  return <ExamPage params={params} searchParams={searchParams} />;
}
