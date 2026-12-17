"use client";

import {
  Check,
  Clock,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plane,
  X,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { memo, useRef } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import {
  LOW_ATTENDANCE_PERCENT,
  type StudentRow,
} from "@/lib/mock/students-shared";
import { cn } from "@/lib/utils";

import { initials, telHref, whatsappNumber } from "../../lib/params";
import { useStudentsActions } from "../actions-provider";

/** Column layout shared by the header and the rows from the md breakpoint up. */
export const COLUMNS =
  "md:grid-cols-[1.75rem_2.2fr_1fr_1.8fr_1.2fr_1.3fr_.9fr_2.25rem]";

export type Show = { fees: boolean; attendance: boolean; contact: boolean };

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

const TODAY_ICON = {
  present: Check,
  late: Clock,
  absent: X,
  leave: Plane,
  notMarked: Clock,
  none: Clock,
} as const;

/** One student. Memoised, so selecting a row re-renders only that row. */
export const StudentRowItem = memo(function StudentRowItem({
  row: r,
  selected,
  onSelect,
  show,
}: {
  row: StudentRow;
  selected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  show: Show;
}) {
  const t = useTranslations("Students.list");
  const format = useFormatter();
  const { permissions, open, preload } = useStudentsActions();
  const menuRef = useRef<HTMLButtonElement>(null);
  const percent = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });
  const TodayIcon = TODAY_ICON[r.today];
  const ref = {
    id: r.id,
    name: r.name,
    sectionId: r.sectionId,
    sectionLabel: r.sectionLabel,
    roll: r.roll,
    duesPaisa: r.duesPaisa,
    overdueDays: r.overdueDays,
    guardianName: r.guardianName,
    guardianPhone: r.guardianPhone,
  };
  const active = r.status === "active";

  return (
    <li
      className={cn(
        "hover:bg-muted/50 relative grid gap-3 border-t px-4 py-3 md:items-center",
        COLUMNS,
        selected && "bg-primary-soft",
      )}
    >
      <Checkbox
        checked={selected}
        onCheckedChange={(v) => onSelect(r.id, v === true)}
        aria-label={t("select", { name: r.name })}
      />
      <div className="flex min-w-0 items-center gap-3">
        <Avatar>
          <AvatarFallback>{initials(r.name)}</AvatarFallback>
        </Avatar>
        <div className="grid min-w-0">
          <Link
            href={`/students/${r.id}`}
            className="truncate font-medium underline-offset-4 hover:underline"
          >
            {r.name}
          </Link>
          <span className="text-muted-foreground text-xs">{r.admissionNo}</span>
        </div>
      </div>
      <Cell label={t("columns.class")}>
        <span>{r.sectionLabel}</span>
        <span className="text-muted-foreground text-xs">
          {t("roll", { roll: r.roll })}
        </span>
      </Cell>
      <Cell label={t("columns.guardian")}>
        <span className="truncate">{r.guardianName}</span>
        {show.contact ? (
          r.guardianPhone ? (
            <span className="flex flex-wrap items-center gap-1">
              <Button
                variant="ghost"
                size="xs"
                dir="ltr"
                render={
                  <a
                    href={telHref(r.guardianPhone)}
                    aria-label={t("call", { name: r.guardianName })}
                  />
                }
              >
                <Phone aria-hidden="true" />
                {r.guardianPhone}
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                render={
                  <a
                    href={`https://wa.me/${whatsappNumber(r.guardianPhone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("whatsapp", { name: r.guardianName })}
                  />
                }
              >
                <MessageCircle aria-hidden="true" />
              </Button>
            </span>
          ) : (
            <span className="text-warning text-xs">{t("noPhone")}</span>
          )
        ) : null}
      </Cell>
      {show.attendance ? (
        <Cell label={t("columns.attendance")}>
          {active && r.attendance !== null ? (
            <>
              <span
                className={cn(
                  "tabular-nums",
                  r.attendance < LOW_ATTENDANCE_PERCENT &&
                    "text-danger font-medium",
                )}
              >
                {percent(r.attendance)}
                {r.attendance < LOW_ATTENDANCE_PERCENT ? ` · ${t("low")}` : ""}
              </span>
              <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
                <TodayIcon
                  aria-hidden="true"
                  className={cn("size-3", r.today === "leave" && "text-gold")}
                />
                {t(`today.${r.today}`)}
                {r.streak >= 3 ? ` · ${t("streak", { count: r.streak })}` : ""}
              </span>
            </>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </Cell>
      ) : (
        <span className="hidden md:block" />
      )}
      {show.fees ? (
        <Cell label={t("columns.fees")}>
          {r.duesPaisa > 0 ? (
            <>
              <span className="font-medium tabular-nums">
                {t("money", {
                  amount: format.number(Math.trunc(r.duesPaisa / 100)),
                })}
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "w-fit rounded-md",
                  r.overdueDays > 30 && "text-danger",
                )}
              >
                {t("overdue", { days: r.overdueDays })}
              </Badge>
            </>
          ) : (
            <span className="text-success inline-flex items-center gap-1">
              <Check aria-hidden="true" className="size-3.5" />
              {t("clear")}
            </span>
          )}
        </Cell>
      ) : (
        <span className="hidden md:block" />
      )}
      <Cell label={t("columns.status")}>
        <Badge variant="outline" className="w-fit rounded-md">
          {t(
            `statuses.${r.status === "withdrawn" ? "withdrawn" : r.isNew ? "new" : "active"}`,
          )}
        </Badge>
      </Cell>
      <div className="flex md:justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                ref={menuRef}
                variant="ghost"
                size="icon-sm"
                aria-label={t("menu.more", { name: r.name })}
              />
            }
          >
            <MoreHorizontal aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link href={`/students/${r.id}`} />}>
              {t("menu.view")}
            </DropdownMenuItem>
            {active && permissions.update ? (
              <DropdownMenuItem
                onClick={() =>
                  open({ type: "edit", id: r.id }, menuRef.current)
                }
                onPointerEnter={() => preload("edit")}
              >
                {t("menu.edit")}
              </DropdownMenuItem>
            ) : null}
            {active && permissions.changeSection ? (
              <DropdownMenuItem
                onClick={() =>
                  open({ type: "section", row: ref }, menuRef.current)
                }
                onPointerEnter={() => preload("section")}
              >
                {t("menu.changeSection")}
              </DropdownMenuItem>
            ) : null}
            {active && show.fees && r.duesPaisa > 0 ? (
              <DropdownMenuItem
                onClick={() =>
                  open({ type: "reminder", row: ref }, menuRef.current)
                }
                onPointerEnter={() => preload("reminder")}
              >
                {t("menu.reminder")}
              </DropdownMenuItem>
            ) : null}
            {active && permissions.withdraw ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() =>
                    open({ type: "withdraw", row: ref }, menuRef.current)
                  }
                  onPointerEnter={() => preload("withdraw")}
                >
                  {t("menu.withdraw")}
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
});
