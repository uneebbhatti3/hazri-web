import { NoticesPage } from "@/features/(app)/notices";

export default function Page({ searchParams }: PageProps<"/[locale]/notices">) {
  return <NoticesPage searchParams={searchParams} />;
}
