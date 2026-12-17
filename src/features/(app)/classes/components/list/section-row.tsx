"use client";

import { Clock, MoreHorizontal } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Link } from "@/i18n/navigation";
import type { SectionView } from "@/lib/mock/classes-shared";
import { cn } from "@/lib/utils";

import { classesHref } from "../../lib/filters";
import { useClassesActions } from "../actions-provider";
import { StatusChip } from "../status-chip";

/** Column layout shared by the header and the rows from the md breakpoint up. */
export const COLUMNS = "md:grid-cols-[1fr_1.6fr_.8fr_2fr_1.1fr_1fr_2.5rem]";

function Cell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-0.5 text-sm">
      <span className="text-muted-foreground text-xs md:hidden">{label}</span>
      {children}
    </div>
  );
}

/** One section. The name is a real link that stretches over the row, so the whole row opens the detail sheet. */
export function SectionRow({
  section: s,
  keep,
}: {
  section: SectionView;
  /** The other URL params to keep when opening the sheet. */
  keep: Record<string, string>;
}) {
  const t = useTranslations("Classes.list");
  const format = useFormatter();
  const { permissions, open, preload } = useClassesActions();
  const menuRef = useRef<HTMLButtonElement>(null);
  const percent = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });
  const href = classesHref({ ...keep, section: s.id });
  const canMenu = permissions.manageSections || permissions.assignTeacher;

  return (
    <li
      className={cn(
        "hover:bg-muted/50 relative grid gap-3 border-t px-4 py-3 md:items-center",
        COLUMNS,
      )}
    >
      <Link
        href={href}
        scroll={false}
        aria-label={t("open", { label: s.label })}
        className="focus-visible:ring-ring font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-[var(--ring)] focus-visible:after:ring-inset"
      >
        {t("sectionName", { name: s.name })}
      </Link>
      <Cell label={t("columns.teacher")}>
        {s.teacherName ? (
          <span>{s.teacherName}</span>
        ) : permissions.assignTeacher ? (
          <Button
            variant="outline"
            size="xs"
            className="relative z-10 w-fit"
            onClick={(e) =>
              open({ type: "assign", section: s }, e.currentTarget)
            }
            onPointerEnter={() => preload("assign")}
            onFocus={() => preload("assign")}
          >
            {t("assign")}
          </Button>
        ) : (
          <span className="text-muted-foreground">{t("noTeacher")}</span>
        )}
      </Cell>
      <Cell label={t("columns.room")}>
        <span>{s.room || "—"}</span>
      </Cell>
      <Cell label={t("columns.students")}>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="tabular-nums">
              {t("seats", {
                n: format.number(s.strength),
                capacity: format.number(s.capacity),
              })}
            </span>
            <StatusChip status={s.status} />
          </div>
          <Progress
            value={Math.min((s.strength / s.capacity) * 100, 100)}
            aria-label={t("columns.students")}
            className={cn(
              s.status === "over" &&
                "**:data-[slot=progress-indicator]:bg-danger",
            )}
          />
        </div>
      </Cell>
      <Cell label={t("columns.attendance")}>
        {s.attendanceRate !== null ? (
          <span className="tabular-nums">{percent(s.attendanceRate)}</span>
        ) : s.strength > 0 ? (
          <span className="text-muted-foreground inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" />
            {t("notMarked")}
          </span>
        ) : (
          <span>—</span>
        )}
      </Cell>
      <Cell label={t("columns.fees")}>
        {s.feeRate !== null ? (
          <span className="tabular-nums">{percent(s.feeRate)}</span>
        ) : (
          <span className="text-muted-foreground">{t("noFees")}</span>
        )}
      </Cell>
      <div className="relative z-10 flex md:justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                ref={menuRef}
                variant="ghost"
                size="icon-sm"
                aria-label={t("menu.more", { label: s.label })}
              />
            }
          >
            <MoreHorizontal aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link href={href} scroll={false} />}>
              {t("menu.view")}
            </DropdownMenuItem>
            {canMenu ? <DropdownMenuSeparator /> : null}
            {permissions.manageSections ? (
              <DropdownMenuItem
                onClick={() =>
                  open({ type: "editSection", section: s }, menuRef.current)
                }
                onPointerEnter={() => preload("editSection")}
              >
                {t("menu.edit")}
              </DropdownMenuItem>
            ) : null}
            {permissions.assignTeacher ? (
              <DropdownMenuItem
                onClick={() =>
                  open({ type: "assign", section: s }, menuRef.current)
                }
                onPointerEnter={() => preload("assign")}
              >
                {t("menu.assign")}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              render={<Link href={`/attendance?mark=${s.id}`} />}
            >
              {t("menu.markAttendance")}
            </DropdownMenuItem>
            {permissions.manageSections ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() =>
                    open({ type: "deleteSection", section: s }, menuRef.current)
                  }
                  onPointerEnter={() => preload("deleteSection")}
                >
                  {t("menu.delete")}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}
