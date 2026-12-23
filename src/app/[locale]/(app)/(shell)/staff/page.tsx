import { StaffPage } from "@/features/(app)/staff";

export default function Page({ searchParams }: PageProps<"/[locale]/staff">) {
  return <StaffPage searchParams={searchParams} />;
}
