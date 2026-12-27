import { ClassesPage } from "@/features/(app)/classes";

export default function Page({ searchParams }: PageProps<"/[locale]/classes">) {
  return <ClassesPage searchParams={searchParams} />;
}
