import { MarkPage } from "@/features/(app)/attendance";

export default function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/attendance/[sectionId]">) {
  return <MarkPage params={params} searchParams={searchParams} />;
}
