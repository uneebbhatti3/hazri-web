import { getBoard } from "@/lib/mock/notices";
import { currentRoleId } from "@/config/permissions";
import type { BoardFilters } from "@/lib/mock/notices-shared";

import { BoardList } from "./board-list";

export async function BoardView({ filters }: { filters: BoardFilters }) {
  const data = await getBoard(currentRoleId, filters);
  return <BoardList data={data} filters={filters} />;
}
