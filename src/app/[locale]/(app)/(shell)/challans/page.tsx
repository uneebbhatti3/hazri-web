import { ChallansPage } from "@/features/(app)/fees";

export default function Page({
  searchParams,
}: PageProps<"/[locale]/challans">) {
  return <ChallansPage searchParams={searchParams} />;
}
