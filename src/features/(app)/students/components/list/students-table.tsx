import { can } from "@/config/permissions";
import { getSectionOptions, listStudents } from "@/lib/mock/students";

import { scope } from "../cards/scope";
import { parseFilters, type Params } from "../../lib/params";

import { TableView } from "./table-view";
import { Toolbar } from "./toolbar";

/** Loads one page of students for the filters in the URL: the toolbar and the table. */
export async function StudentsTable({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const filters = parseFilters(await searchParams);
  const [data, sections] = await Promise.all([
    listStudents(filters, scope),
    getSectionOptions(),
  ]);
  const show = {
    fees: can("students.view_fees"),
    attendance: can("attendance.view"),
    contact: can("students.view_guardian_contact"),
  };
  return (
    <div className="grid gap-3">
      <Toolbar
        filters={filters}
        sections={sections}
        showFees={show.fees}
        showAttendance={show.attendance}
      />
      <TableView {...data} filters={filters} show={show} />
    </div>
  );
}
