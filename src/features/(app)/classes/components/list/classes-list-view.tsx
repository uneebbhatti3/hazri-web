"use client";

import {
  ChevronDown,
  MoreHorizontal,
  Plus,
  SearchX,
  School,
  Layers,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Link } from "@/i18n/navigation";
import type { ClassGroup, Filters } from "@/lib/mock/classes-shared";
import { cn } from "@/lib/utils";

import { useClassesActions } from "../actions-provider";

import { SectionRow, COLUMNS } from "./section-row";
import { Toolbar } from "./toolbar";

function ClassMenu({ group }: { group: ClassGroup }) {
  const t = useTranslations("Classes.list");
  const { open, preload } = useClassesActions();
  const ref = useRef<HTMLButtonElement>(null);
  const cls = {
    id: group.id,
    name: group.name,
    wing: group.wing,
    order: group.order,
    sectionCount: group.sectionCount,
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            ref={ref}
            variant="ghost"
            size="icon-sm"
            aria-label={t("menu.classActions", { name: group.name })}
          />
        }
      >
        <MoreHorizontal aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => open({ type: "editClass", cls }, ref.current)}
          onPointerEnter={() => preload("editClass")}
        >
          {t("menu.editClass")}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() => open({ type: "deleteClass", cls }, ref.current)}
          onPointerEnter={() => preload("deleteClass")}
        >
          {t("menu.deleteClass")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The classes grouped by class, with the toolbar. Holds only which groups are open. */
export function ClassesListView({
  groups,
  filters,
  matching,
  classCount,
}: {
  groups: ClassGroup[];
  filters: Filters;
  matching: number;
  classCount: number;
}) {
  const t = useTranslations("Classes");
  const format = useFormatter();
  const { permissions, open, preload } = useClassesActions();
  const params = useSearchParams();
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const keep = Object.fromEntries(
    [...params.entries()].filter(([k]) => k !== "section" && k !== "tab"),
  );
  const filtered =
    filters.q !== "" || filters.wing !== "all" || filters.status !== "all";

  return (
    <Card id="list">
      <CardHeader className="gap-3">
        <CardTitle>{t("list.title")}</CardTitle>
        <Toolbar
          filters={filters}
          onExpandAll={() => setClosed(new Set())}
          onCollapseAll={() => setClosed(new Set(groups.map((g) => g.id)))}
        />
      </CardHeader>
      <CardContent className="grid gap-3">
        {classCount === 0 ? (
          <CardEmpty
            title={t("list.title")}
            heading={t("empty.noClassesTitle")}
            description={t("empty.noClassesDescription")}
            icon={School}
          >
            {permissions.manageClasses ? (
              <Button
                onClick={(e) => open({ type: "addClass" }, e.currentTarget)}
              >
                <Plus aria-hidden="true" />
                {t("addClass")}
              </Button>
            ) : null}
          </CardEmpty>
        ) : matching === 0 && filtered ? (
          <CardEmpty
            title={t("list.title")}
            heading={t("empty.noResultsTitle")}
            description={t("empty.noResultsDescription")}
            icon={SearchX}
          >
            <Button variant="outline" render={<Link href="/classes#list" />}>
              {t("toolbar.clear")}
            </Button>
          </CardEmpty>
        ) : (
          <>
            <div
              className={cn(
                "text-muted-foreground hidden gap-3 px-4 text-xs font-medium md:grid",
                COLUMNS,
              )}
              aria-hidden="true"
            >
              <span>{t("list.columns.section")}</span>
              <span>{t("list.columns.teacher")}</span>
              <span>{t("list.columns.room")}</span>
              <span>{t("list.columns.students")}</span>
              <span>{t("list.columns.attendance")}</span>
              <span>{t("list.columns.fees")}</span>
              <span />
            </div>
            {groups.map((g) => (
              <Collapsible
                key={g.id}
                open={!closed.has(g.id)}
                onOpenChange={(isOpen) =>
                  setClosed((prev) => {
                    const next = new Set(prev);
                    if (isOpen) next.delete(g.id);
                    else next.add(g.id);
                    return next;
                  })
                }
                className="overflow-hidden rounded-lg border"
              >
                <div className="bg-muted/40 flex flex-wrap items-center gap-2 px-3 py-2">
                  <CollapsibleTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        className="font-semibold"
                      />
                    }
                  >
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 transition-transform in-data-[closed]:-rotate-90 in-data-[panel-open]:rotate-0"
                    />
                    {g.name}
                  </CollapsibleTrigger>
                  <p className="text-muted-foreground text-xs">
                    {t("list.classMeta", {
                      wing: t(`wings.${g.wing}`),
                      sections: t("list.sectionCount", {
                        count: g.sectionCount,
                      }),
                      students: format.number(g.students),
                      capacity: format.number(g.capacity),
                    })}
                  </p>
                  <div className="ms-auto flex items-center gap-1">
                    {permissions.manageSections ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) =>
                          open(
                            { type: "addSection", classId: g.id },
                            e.currentTarget,
                          )
                        }
                        onPointerEnter={() => preload("addSection")}
                        onFocus={() => preload("addSection")}
                      >
                        <Plus aria-hidden="true" />
                        {t("list.addSectionTo")}
                      </Button>
                    ) : null}
                    {permissions.manageClasses ? <ClassMenu group={g} /> : null}
                  </div>
                </div>
                <CollapsibleContent>
                  {g.rows.length === 0 ? (
                    <div className="border-t p-3">
                      <CardEmptyInline
                        heading={t("empty.noSectionsTitle")}
                        description={t("empty.noSectionsDescription")}
                      >
                        {permissions.manageSections ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) =>
                              open(
                                { type: "addSection", classId: g.id },
                                e.currentTarget,
                              )
                            }
                          >
                            <Plus aria-hidden="true" />
                            {t("list.addSectionTo")}
                          </Button>
                        ) : null}
                      </CardEmptyInline>
                    </div>
                  ) : (
                    <ul>
                      {g.rows.map((s) => (
                        <SectionRow key={s.id} section={s} keep={keep} />
                      ))}
                    </ul>
                  )}
                </CollapsibleContent>
              </Collapsible>
            ))}
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** An empty state inside a card that already has its own title. */
function CardEmptyInline({
  heading,
  description,
  children,
}: {
  heading: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <Empty className="p-4">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Layers aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-base">{heading}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children}
    </Empty>
  );
}
