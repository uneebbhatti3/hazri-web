import {
  Banknote,
  CalendarX,
  ClipboardList,
  Phone,
  MessageCircle,
  Users,
} from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { can } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import {
  getStudent,
  getStudentAttendance,
  getStudentFees,
  getStudentResults,
} from "@/lib/mock/students";
import { TODAY_ISO } from "@/lib/mock/students-shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { telHref, whatsappNumber } from "../../lib/params";
import { BlankState } from "../blank-state";
import { scope } from "../cards/scope";

import { AttendanceCalendar } from "./attendance-calendar";
import { Sensitive } from "./sensitive";

function Facts({
  items,
}: {
  items: { label: string; value: React.ReactNode }[];
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label} className="bg-muted/50 rounded-lg p-3">
          <dt className="text-muted-foreground text-xs">{i.label}</dt>
          <dd className="font-medium">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export async function OverviewTab({ id }: { id: string }) {
  const [s, t, format] = await Promise.all([
    getStudent(id, scope),
    getTranslations("Students.profile.overview"),
    getFormatter(),
  ]);
  if (!s) return null;
  const contact = can("students.view_guardian_contact");
  const sensitive = can("students.view_sensitive");
  const date = (iso: string | null) =>
    iso
      ? format.dateTime(new Date(`${iso}T12:00:00Z`), {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })
      : t("missing");
  return (
    <div className="grid gap-6">
      <section className="grid gap-3" aria-label={t("personal")}>
        <h2 className="text-lg font-semibold">{t("personal")}</h2>
        <Facts
          items={[
            { label: t("gender"), value: t(`genders.${s.gender}`) },
            { label: t("dob"), value: date(s.dob) },
            { label: t("address"), value: s.address },
            {
              label: t("previousSchool"),
              value: s.previousSchool ?? t("none"),
            },
            ...(sensitive
              ? [
                  {
                    label: t("bForm"),
                    value: s.bForm ? (
                      <Sensitive
                        id={s.id}
                        field="bForm"
                        mask="•••••-•••••••-•"
                      />
                    ) : (
                      t("missing")
                    ),
                  },
                  {
                    label: t("medical"),
                    value: s.medicalNotes ? (
                      <Sensitive
                        id={s.id}
                        field="medicalNotes"
                        mask={t("hidden")}
                      />
                    ) : (
                      t("none")
                    ),
                  },
                ]
              : []),
          ]}
        />
      </section>
      <section className="grid gap-3" aria-label={t("guardians")}>
        <h2 className="text-lg font-semibold">{t("guardians")}</h2>
        <ul className="grid gap-2">
          {s.guardians.map((g) => (
            <li
              key={g.id}
              className="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"
            >
              <div className="grid">
                <span className="flex items-center gap-2 font-medium">
                  {g.name}
                  {g.primary ? (
                    <Badge variant="secondary" className="rounded-md">
                      {t("primary")}
                    </Badge>
                  ) : null}
                </span>
                <span className="text-muted-foreground text-xs">
                  {t(`relations.${g.relation}`)}
                </span>
              </div>
              {contact ? (
                g.phone ? (
                  <span className="ms-auto flex flex-wrap gap-1 print:hidden">
                    <Button
                      variant="outline"
                      size="sm"
                      dir="ltr"
                      render={
                        <a
                          href={telHref(g.phone)}
                          aria-label={t("call", { name: g.name })}
                        />
                      }
                    >
                      <Phone aria-hidden="true" />
                      {g.phone}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      render={
                        <a
                          href={`https://wa.me/${whatsappNumber(g.phone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("whatsapp", { name: g.name })}
                        />
                      }
                    >
                      <MessageCircle aria-hidden="true" />
                    </Button>
                  </span>
                ) : (
                  <span className="text-warning ms-auto text-xs">
                    {t("noPhone")}
                  </span>
                )
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3" aria-label={t("siblings")}>
        <h2 className="text-lg font-semibold">{t("siblings")}</h2>
        {s.siblings.length === 0 ? (
          <BlankState
            icon={Users}
            heading={t("noSiblingsTitle")}
            description={t("noSiblingsDescription")}
          />
        ) : (
          <ul className="divide-border grid divide-y rounded-lg border">
            {s.siblings.map((x) => (
              <li
                key={x.id}
                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
              >
                <Link
                  href={`/students/${x.id}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {x.name}
                </Link>
                <span className="text-muted-foreground">
                  {x.sectionLabel}
                  {x.status === "withdrawn" ? ` · ${t("withdrawn")}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export async function AttendanceTab({ id }: { id: string }) {
  const [a, t, format] = await Promise.all([
    getStudentAttendance(id),
    getTranslations("Students.profile.attendance"),
    getFormatter(),
  ]);
  if (!a) {
    return (
      <BlankState
        icon={CalendarX}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  return (
    <div className="grid gap-4">
      <Facts
        items={[
          {
            label: t("percent"),
            value:
              a.percent === null
                ? "—"
                : format.number(a.percent, {
                    style: "percent",
                    maximumFractionDigits: 1,
                  }),
          },
          { label: t("streak"), value: t("days", { count: a.streak }) },
          {
            label: t("absencesYear"),
            value: t("days", { count: a.absencesYear }),
          },
        ]}
      />
      <AttendanceCalendar today={TODAY_ISO} days={a.month} />
    </div>
  );
}

export async function FeesTab({ id }: { id: string }) {
  const [f, t, format] = await Promise.all([
    getStudentFees(id),
    getTranslations("Students.profile.fees"),
    getFormatter(),
  ]);
  if (!f) {
    return (
      <BlankState
        icon={Banknote}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  const money = (paisa: number) =>
    t("money", { amount: format.number(Math.trunc(paisa / 100)) });
  return (
    <div className="grid gap-4">
      <Facts
        items={[
          { label: t("billed"), value: money(f.billedPaisa) },
          { label: t("collected"), value: money(f.collectedPaisa) },
          {
            label: t("dues"),
            value:
              f.duesPaisa > 0
                ? `${money(f.duesPaisa)} · ${t("overdue", { days: f.overdueDays })}`
                : t("clear"),
          },
        ]}
      />
      <section className="grid gap-2" aria-label={t("payments")}>
        <h2 className="text-lg font-semibold">{t("payments")}</h2>
        {f.payments.length === 0 ? (
          <BlankState
            icon={Banknote}
            heading={t("noPaymentsTitle")}
            description={t("noPaymentsDescription")}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("receipt")}</TableHead>
                <TableHead>{t("date")}</TableHead>
                <TableHead>{t("method")}</TableHead>
                <TableHead className="text-end">{t("amount")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {f.payments.map((p) => (
                <TableRow key={p.receipt}>
                  <TableCell className="font-mono text-xs" dir="ltr">
                    {p.receipt}
                  </TableCell>
                  <TableCell>
                    {format.dateTime(new Date(p.paidAt), {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      timeZone: "Asia/Karachi",
                    })}
                  </TableCell>
                  <TableCell>{t(`methods.${p.method}`)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {money(p.paisa)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
      <Link
        href="/fees"
        className="text-primary w-fit text-sm font-medium underline-offset-4 hover:underline print:hidden"
      >
        {t("open")}
      </Link>
    </div>
  );
}

export async function ResultsTab({ id }: { id: string }) {
  const [r, t, format] = await Promise.all([
    getStudentResults(id),
    getTranslations("Students.profile.results"),
    getFormatter(),
  ]);
  if (!r) {
    return (
      <BlankState
        icon={ClipboardList}
        heading={t("emptyTitle")}
        description={t("emptyDescription")}
      />
    );
  }
  const pct = (n: number) =>
    format.number(n, { style: "percent", maximumFractionDigits: 0 });
  return (
    <div className="grid gap-6">
      <section className="grid gap-2" aria-label={t("exams")}>
        <h2 className="text-lg font-semibold">{t("exams")}</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("exam")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead className="text-end">{t("percent")}</TableHead>
              <TableHead className="text-end">{t("grade")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {r.exams.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">
                  <Link
                    href={`/exams/${e.id}?card=${id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {e.name}
                  </Link>
                </TableCell>
                <TableCell>
                  {format.dateTime(new Date(`${e.date}T12:00:00Z`), {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </TableCell>
                <TableCell className="text-end tabular-nums">
                  {pct(e.percent)}
                </TableCell>
                <TableCell className="text-end">{e.grade}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      <section className="grid gap-2" aria-label={t("latest")}>
        <h2 className="text-lg font-semibold">
          {t("latest", { name: r.exams[0]!.name })}
        </h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("subject")}</TableHead>
              <TableHead className="text-end">{t("marks")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {r.latest.map((m) => (
              <TableRow key={m.subject}>
                <TableCell>{m.subject}</TableCell>
                <TableCell className="text-end tabular-nums">
                  {format.number(m.marks)} / {format.number(m.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
