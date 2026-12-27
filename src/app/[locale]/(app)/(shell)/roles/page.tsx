import { RolesPage } from "@/features/(app)/roles";

export default function Page({ searchParams }: PageProps<"/[locale]/roles">) {
  return <RolesPage searchParams={searchParams} />;
}
