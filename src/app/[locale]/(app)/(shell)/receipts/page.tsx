import { ReceiptsPage } from "@/features/(app)/fees";

export default function Page({
  searchParams,
}: PageProps<"/[locale]/receipts">) {
  return <ReceiptsPage searchParams={searchParams} />;
}
