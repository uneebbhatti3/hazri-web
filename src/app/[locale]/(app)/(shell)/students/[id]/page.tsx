import { ProfilePage } from "@/features/(app)/students";

export default function Page({
  params,
  searchParams,
}: PageProps<"/[locale]/students/[id]">) {
  return <ProfilePage params={params} searchParams={searchParams} />;
}
