import { ExamsPage } from "@/features/(app)/exams";

export default function Page({ searchParams }: PageProps<"/[locale]/exams">) {
  return <ExamsPage searchParams={searchParams} />;
}
