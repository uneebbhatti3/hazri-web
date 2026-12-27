import { Part } from "../part";
import { ListSkeleton, SummarySkeleton } from "../skeleton/skeletons";
import type { Filters } from "@/lib/mock/staff-shared";

import { DirectoryTable } from "./directory-table";
import { Summary } from "./summary";

export function DirectoryView({ filters }: { filters: Filters }) {
  return (
    <>
      <Part fallback={<SummarySkeleton />}>
        <Summary />
      </Part>
      <Part fallback={<ListSkeleton />}>
        <DirectoryTable filters={filters} />
      </Part>
    </>
  );
}
