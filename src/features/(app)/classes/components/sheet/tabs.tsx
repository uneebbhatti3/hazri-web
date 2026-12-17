import {
  CalendarX,
  CircleDollarSign,
  GraduationCap,
  Layers,
  User,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Link } from "@/i18n/navigation";
import {
  getSectionAttendance,
  getSectionFees,
  getSectionOverview,
  getSectionStudents,
  getSectionSubjects,
} from "@/lib/mock/classes";

import { EditSectionButton } from "./edit-section-button";
import { TrendChart } from "./trend-chart";

function NotFound() {
  return <Blank icon={Layers} heading="—" description="" />;
}

function Blank({
  icon: Icon,
  heading,
  description,
  children,
}: {
  icon: typeof Layers;
  heading: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <Empty className="p-6">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-base">{heading}</EmptyTitle>
        {description ? (
          <EmptyDescription>{description}</EmptyDescription>
        ) : null}
      </EmptyHeader>
      {children}
    </Empty>
  );
}

function Facts({
  items,
}: {
  items: { label: string; value: React.ReactNode }[];
}) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {items.map((i) => (
        <div key={i.label} className="bg-muted/50 rounded-lg p-3">
          <dt className="text-muted-foreground text-xs">{i.label}</dt>
          <dd className="font-medium tabular-nums">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export async function OverviewTab({ id }: { id: string }) {
  const [s, t, format] = await Promise.all([
    getSectionOverview(id),
    getTranslations("Classes.sheet.overview"),
    getFormatter(),
  ]);
  if (!s) return <NotFound />;
  const n = (v: number) => format.number(v);
  return (
    <div className="grid gap-4">
      <Facts
        items={[
          { label: t("teacher"), value: s.teacherName ?? t("noTeacher") },
          { label: t("room"), value: s.room || "—" },
          {
            label: t("strength"),
            value: t("seats", { n: n(s.strength), capacity: n(s.capacity) }),
          },
          {
            label: t("gender"),
            value: t("split", { boys: n(s.boys), girls: n(s.girls) }),
          },
          {
            label: t("attendance"),
            value:
              s.attendanceRate !== null
                ? format.number(s.attendanceRate, {
                    style: "percent",
                    maximumFractionDigits: 0,
                  })
                : t("notMarked"),
          },
          {
            label: t("passRate"),
            value:
              s.passRate !== null
                ? format.number(s.passRate, {
                    style: "percent",
                    maximumFractionDigits: 0,
                  })
                : "—",
          },
        ]}
      />
      <EditSectionButton section={s} />
    </div>
  );
}

export async function StudentsTab({ id }: { id: string }) {
  const [data, t, format] = await Promise.all([
    getSectionStudents(id),
    getTranslations("Classes.sheet.students"),
    getFormatter(),
  ]);
  const section = await getSectionOverview(id);
  if (data.total === 0) {
    return (
      <Blank
        icon={GraduationCap}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  return (
    <div className="grid gap-3">
      <p className="text-muted-foreground text-sm">
        {t("summary", {
          shown: format.number(data.first.length),
          total: format.number(data.total),
        })}
      </p>
      <ul className="divide-border grid divide-y rounded-lg border">
        {data.first.map((s) => (
          <li key={s.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="text-muted-foreground w-10 tabular-nums">
              {s.roll}
            </span>
            <Link
              href={`/students/${s.id}`}
              className="font-medium underline-offset-4 hover:underline"
            >
              {s.name}
            </Link>
            <span
              className="text-muted-foreground ms-auto text-xs tabular-nums"
              dir="ltr"
            >
              {s.phone}
            </span>
          </li>
        ))}
      </ul>
      {section ? (
        <Link
          href={`/students?class=${section.classId}&section=${section.id}`}
          className="text-primary text-sm font-medium underline-offset-4 hover:underline"
        >
          {t("viewAll")}
        </Link>
      ) : null}
    </div>
  );
}

export async function SubjectsTab({ id }: { id: string }) {
  const [subjects, t] = await Promise.all([
    getSectionSubjects(id),
    getTranslations("Classes.sheet.subjects"),
  ]);
  if (subjects.length === 0) {
    return (
      <Blank
        icon={Layers}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  return (
    <ul className="divide-border grid divide-y rounded-lg border">
      {subjects.map((s) => (
        <li
          key={s.name}
          className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
        >
          <span className="font-medium">{s.name}</span>
          <span className="text-muted-foreground inline-flex items-center gap-1.5">
            <User aria-hidden="true" className="size-3.5" />
            {s.teacherName}
          </span>
        </li>
      ))}
    </ul>
  );
}

export async function AttendanceTab({ id }: { id: string }) {
  const [a, t, format] = await Promise.all([
    getSectionAttendance(id),
    getTranslations("Classes.sheet.attendance"),
    getFormatter(),
  ]);
  if (!a || a.strength === 0) {
    return (
      <Blank
        icon={CalendarX}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  const average = a.trend.length
    ? a.trend.reduce((n, d) => n + d.rate, 0) / a.trend.length
    : 0;
  return (
    <div className="grid gap-4">
      <Facts
        items={[
          {
            label: t("today"),
            value: a.marked
              ? t("present", {
                  present: format.number(a.present),
                  strength: format.number(a.strength),
                })
              : t("notMarked"),
          },
          {
            label: t("average"),
            value: format.number(average, {
              style: "percent",
              maximumFractionDigits: 0,
            }),
          },
        ]}
      />
      <div className="grid gap-1">
        <h3 className="text-sm font-medium">{t("trend")}</h3>
        <TrendChart days={a.trend} />
      </div>
      <Link
        href={`/attendance?view=register&section=${id}`}
        className="text-primary text-sm font-medium underline-offset-4 hover:underline"
      >
        {t("open")}
      </Link>
    </div>
  );
}

export async function FeesTab({ id }: { id: string }) {
  const [s, t, format, tm] = await Promise.all([
    getSectionFees(id),
    getTranslations("Classes.sheet.fees"),
    getFormatter(),
    getTranslations("Classes"),
  ]);
  if (!s || s.billedPaisa === 0) {
    return (
      <Blank
        icon={CircleDollarSign}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  const money = (paisa: number) =>
    tm("money", { amount: format.number(Math.trunc(paisa / 100)) });
  return (
    <div className="grid gap-4">
      <Facts
        items={[
          { label: t("collected"), value: money(s.collectedPaisa) },
          { label: t("billed"), value: money(s.billedPaisa) },
          {
            label: t("rate"),
            value: format.number(s.feeRate ?? 0, {
              style: "percent",
              maximumFractionDigits: 0,
            }),
          },
          {
            label: t("dues"),
            value: t("duesStudents", { count: s.duesStudents }),
          },
        ]}
      />
      <Link
        href="/fees"
        className="text-primary text-sm font-medium underline-offset-4 hover:underline"
      >
        {t("open")}
      </Link>
    </div>
  );
}
