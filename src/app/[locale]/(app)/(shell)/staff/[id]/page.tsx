import { StaffProfilePage } from "@/features/(app)/staff";

export default function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/staff/[id]">) {
  return <StaffProfilePage params={params} searchParams={searchParams} />;
}
