"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import { CircleHelp, Repeat, TriangleAlert, UserX } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { memo, useCallback, useEffect, useRef, useState } from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import {
  DAYS,
  type Board,
  type Cell,
  type CellState,
  type Day,
  type IssueKind,
} from "@/lib/mock/timetable-shared";
import { cn } from "@/lib/utils";

import { formatDay, formatTime } from "../../lib/format";
import { timetableHref } from "../../lib/params";
import { useTimetableActions } from "../actions-provider";

const STATE_STYLE: Record<CellState, string> = {
  normal: "bg-background hover:bg-muted",
  substitute: "bg-info/10 hover:bg-info/15",
  awayUncovered: "bg-danger/10 text-danger hover:bg-danger/15",
  clash: "bg-warning/15 hover:bg-warning/20",
  unassigned: "border-warning border-dashed bg-warning/10 hover:bg-warning/15",
  free: "text-muted-foreground hover:bg-muted",
  empty: "text-muted-foreground",
};
const STATE_ICON: Partial<Record<CellState, typeof Repeat>> = {
  substitute: Repeat,
  awayUncovered: UserX,
  clash: TriangleAlert,
  unassigned: CircleHelp,
};

type CellProps = {
  cell: Cell;
  r: number;
  c: number;
  tabbable: boolean;
  highlight: IssueKind | null;
  current: boolean;
  actionable: boolean;
  onOpen: (cell: Cell, el: HTMLElement) => void;
  onFocusCell: (r: number, c: number) => void;
};

/** One cell. Memoised, so moving focus or hovering re-renders only the cells that change. */
const GridCell = memo(function GridCell({
  cell,
  r,
  c,
  tabbable,
  highlight,
  current,
  actionable,
  onOpen,
  onFocusCell,
}: CellProps) {
  const t = useTranslations("Timetable.board.states");
  const Icon = STATE_ICON[cell.state];
  const second =
    cell.state === "awayUncovered"
      ? t("awayUncovered")
      : cell.state === "unassigned"
        ? t("unassigned")
        : cell.state === "clash"
          ? `${t("clash")} · ${cell.line2}`
          : cell.line2;
  const flagged = highlight !== null && cell.issues.includes(highlight);
  return (
    <button
      type="button"
      data-cell={`${r}-${c}`}
      tabIndex={tabbable ? 0 : -1}
      aria-label={cell.label}
      onClick={(e) => actionable && onOpen(cell, e.currentTarget)}
      onFocus={() => onFocusCell(r, c)}
      className={cn(
        "grid min-h-12 w-full content-center gap-0.5 rounded-md border border-transparent px-2 py-1 text-start outline-none",
        "focus-visible:ring-ring focus-visible:ring-2",
        STATE_STYLE[cell.state],
        current && cell.state === "normal" && "bg-primary-soft",
        flagged && "ring-primary ring-2",
        !actionable && "cursor-default",
      )}
    >
      <span className="flex items-center gap-1 text-xs font-medium">
        {Icon ? <Icon aria-hidden="true" className="size-3 shrink-0" /> : null}
        <span className="truncate">
          {cell.state === "empty" ? "—" : cell.line1}
        </span>
      </span>
      {second && cell.state !== "empty" ? (
        <span className="text-muted-foreground truncate text-[11px]">
          {second}
        </span>
      ) : null}
    </button>
  );
});

/** Rows of a board: a school-wide day, or one week. Arrow keys move between cells. */
export function Grid({
  board,
  mode,
  activeDay,
  highlight,
}: {
  board: Board;
  mode: "today" | "week";
  activeDay: Day | null;
  highlight: IssueKind | null;
}) {
  const t = useTranslations("Timetable.board");
  const format = useFormatter();
  const rtl = useDirection() === "rtl";
  const router = useRouter();
  const params = useSearchParams();
  const { permissions, open, setExport } = useTimetableActions();
  const tableRef = useRef<HTMLTableElement>(null);

  const first = (() => {
    for (let r = 0; r < board.cells.length; r++) {
      const c = board.cells[r]!.findIndex(Boolean);
      if (c >= 0) return { r, c };
    }
    return { r: 0, c: 0 };
  })();
  const [focus, setFocus] = useState(first);

  // What Export CSV downloads for this board.
  useEffect(() => {
    const label = (col: Board["columns"][number]) =>
      mode === "week"
        ? formatDay(format, col.id as Day)
        : `${col.label} ${col.sub}`.trim();
    setExport({
      name: board.title,
      rows: [
        ["", ...board.columns.map(label)],
        ...board.rows.map((row, r) => [
          `${row.label} ${mode === "week" ? (row.group ?? "") : ""}`.trim(),
          ...board.cells[r]!.map((cell) =>
            cell ? [cell.line1, cell.line2].filter(Boolean).join(" / ") : "",
          ),
        ]),
      ],
    });
    return () => setExport(null);
  }, [board, mode, format, setExport]);

  const onOpen = useCallback(
    (cell: Cell, el: HTMLElement) => {
      if (!cell.sectionId) return;
      const target = {
        sectionId: cell.sectionId,
        day: cell.day,
        period: cell.period,
      };
      const away =
        cell.state === "awayUncovered" || cell.state === "substitute";
      if (away && permissions.assignSubstitute) {
        open({ type: "substitute", target }, el);
      } else if (permissions.editSlots) {
        open(
          { type: "slot", target, label: cell.sectionLabel ?? board.title },
          el,
        );
      }
    },
    [open, permissions, board.title],
  );
  const onFocusCell = useCallback(
    (r: number, c: number) => setFocus({ r, c }),
    [],
  );

  function onKeyDown(e: React.KeyboardEvent) {
    const horizontal = rtl
      ? { ArrowRight: -1, ArrowLeft: 1 }
      : { ArrowRight: 1, ArrowLeft: -1 };
    const moves: Record<string, [number, number]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowRight: [0, horizontal.ArrowRight],
      ArrowLeft: [0, horizontal.ArrowLeft],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    let { r, c } = focus;
    for (;;) {
      r += move[0];
      c += move[1];
      if (
        r < 0 ||
        c < 0 ||
        r >= board.cells.length ||
        c >= board.columns.length
      )
        return;
      if (board.cells[r]![c]) break;
    }
    setFocus({ r, c });
    tableRef.current
      ?.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`)
      ?.focus();
  }

  const day = activeDay ?? DAYS[0];
  const width = board.columns.length + 1;
  let lastGroup: string | null = null;

  return (
    <div className="grid gap-2">
      {mode === "week" ? (
        <Tabs
          value={day}
          onValueChange={(v) => {
            const next = Object.fromEntries(params.entries());
            router.replace(
              timetableHref({ ...next, day: String(v) }) + "#board",
              { scroll: false },
            );
          }}
          className="md:hidden print:hidden"
        >
          <TabsList className="w-full">
            {DAYS.map((d) => (
              <TabsTrigger key={d} value={d}>
                {formatDay(format, d)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}
      <div className="max-h-[70vh] overflow-auto rounded-lg border print:max-h-none print:overflow-visible">
        <table
          ref={tableRef}
          role="grid"
          aria-label={t("gridLabel", { name: board.title })}
          onKeyDown={onKeyDown}
          className="w-full border-collapse text-sm"
        >
          <thead>
            <tr>
              <th
                scope="col"
                className="bg-background sticky start-0 top-0 z-20 min-w-24 border-b p-2 text-start text-xs font-medium"
              >
                <span className="sr-only">{t("rowHeader")}</span>
              </th>
              {board.columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  className={cn(
                    "bg-background sticky top-0 z-10 border-b p-2 text-start text-xs font-medium",
                    col.kind === "break"
                      ? "bg-muted w-6 min-w-6 px-0"
                      : "min-w-28",
                    col.current && "bg-primary-soft",
                    mode === "week" &&
                      col.id !== day &&
                      "max-md:hidden print:table-cell",
                  )}
                >
                  {col.kind === "break" ? (
                    <span className="sr-only">
                      {t("break", { time: col.sub })}
                    </span>
                  ) : mode === "week" ? (
                    formatDay(format, col.id as Day)
                  ) : (
                    <span className="grid">
                      <span>{t("period", { n: col.label })}</span>
                      <span className="text-muted-foreground font-normal">
                        {formatSub(format, col.sub)}
                      </span>
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {board.rows.map((row, r) => {
              const heading =
                mode === "today" && row.group !== lastGroup ? row.group : null;
              lastGroup = row.group;
              const isBreak =
                mode === "week" && board.cells[r]!.every((x) => x === null);
              return (
                <RowGroup key={row.id} heading={heading} width={width}>
                  <tr className={isBreak ? "bg-muted" : undefined}>
                    <th
                      scope="row"
                      className="bg-background sticky start-0 z-10 border-b p-2 text-start text-xs font-medium whitespace-nowrap"
                    >
                      {mode === "week" ? (
                        isBreak ? (
                          <span className="text-muted-foreground">
                            {t("breakRow")}
                          </span>
                        ) : (
                          <span className="grid">
                            <span>{t("period", { n: row.label })}</span>
                          </span>
                        )
                      ) : (
                        row.label
                      )}
                      {mode === "week" && row.group ? (
                        <span className="text-muted-foreground block font-normal">
                          {formatSub(format, row.group)}
                        </span>
                      ) : null}
                    </th>
                    {board.columns.map((col, c) => {
                      const cell = board.cells[r]![c];
                      return (
                        <td
                          key={col.id}
                          role="gridcell"
                          className={cn(
                            "border-b p-0.5",
                            col.kind === "break" && "bg-muted",
                            mode === "week" &&
                              col.id !== day &&
                              "max-md:hidden print:table-cell",
                          )}
                        >
                          {cell ? (
                            <GridCell
                              cell={cell}
                              r={r}
                              c={c}
                              tabbable={focus.r === r && focus.c === c}
                              highlight={highlight}
                              current={col.current}
                              actionable={
                                Boolean(cell.sectionId) &&
                                (permissions.editSlots ||
                                  permissions.assignSubstitute)
                              }
                              onOpen={onOpen}
                              onFocusCell={onFocusCell}
                            />
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                </RowGroup>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** "08:00–08:40" as times for the reader's locale. */
function formatSub(format: ReturnType<typeof useFormatter>, range: string) {
  const [start, end] = range.split("–");
  return start && end
    ? `${formatTime(format, start)}–${formatTime(format, end)}`
    : range;
}

function RowGroup({
  heading,
  width,
  children,
}: {
  heading: string | null;
  width: number;
  children: React.ReactNode;
}) {
  return (
    <>
      {heading ? (
        <tr>
          <th
            scope="rowgroup"
            colSpan={width}
            className="bg-muted/60 sticky start-0 border-b px-2 py-1 text-start text-xs font-semibold"
          >
            {heading}
          </th>
        </tr>
      ) : null}
      {children}
    </>
  );
}
