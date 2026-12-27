import { listClasses } from "@/lib/mock/classes";

import { scope } from "../cards/scope";
import { parseParams, type Params } from "../../lib/filters";

import { ClassesListView } from "./classes-list-view";

/** Loads the classes for the filters in the URL and hands them to the client list. */
export async function ClassesList({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const { filters } = parseParams(await searchParams);
  const data = await listClasses(filters, scope);
  return <ClassesListView {...data} filters={filters} />;
}
