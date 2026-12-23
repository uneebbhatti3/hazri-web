import { Phone, TriangleAlert } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { can } from "@/config/permissions";
import { getLoginStatus } from "@/lib/mock/roles";
import {
  getMember,
  getProfile,
  getStaffAudit,
  getStaffLeave,
  getStaffMonth,
  getStaffNames,
  getTeaching,
} from "@/lib/mock/staff";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { YEAR_START } from "@/lib/mock/calendar";
import { LEAVE_POLICY } from "@/lib/mock/staff-shared";

import {
  profileHref,
  scope,
  telHref,
  whatsappNumber,
  type Params,
} from "../../lib/params";
import { RequestLink } from "../request-link";
import { StatusBadge } from "../status-badge";

type Props = { id: string; params: Params };

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-medium">{v ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

const dateFmt =
  (format: Awaited<ReturnType<typeof getFormatter>>) => (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

export async function OverviewTab({ id }: Props) {
  const [p, t, format] = await Promise.all([
    getProfile(id, scope),
    getTranslations("Staff.profile.overview"),
    getFormatter(),
  ]);
  if (!p) notFound();
  const m = p.member;
  const date = dateFmt(format);
  const n = (v: number) => format.number(v);
  // Login status is for whoever may see who has an account.
  const login = can("users.view") ? await getLoginStatus(id) : null;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {p.missing.length > 0 ? (
        <div
          role="status"
          className="border-warning/40 flex items-start gap-2 rounded-lg border p-3 text-sm lg:col-span-2"
        >
          <TriangleAlert
            aria-hidden="true"
            className="text-warning mt-0.5 size-4 shrink-0"
          />
          <p>
            {t("missing", {
              fields: p.missing.map((f) => t(`fields.${f}`)).join(", "),
            })}
          </p>
        </div>
      ) : null}
      <Card>
        <CardHeader>
          <CardTitle>{t("contact")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Facts
            rows={[
              [
                t("phone"),
                <span key="p" className="flex flex-wrap items-center gap-3">
                  <a href={telHref(m.phone)} className="hover:underline">
                    {m.phone}
                  </a>
                  <a
                    href={`https://wa.me/${whatsappNumber(m.phone)}`}
                    className="text-primary text-xs hover:underline"
                  >
                    {t("whatsapp")}
                  </a>
                </span>,
              ],
              [t("email"), m.email],
              [t("address"), m.address],
              [t("cnic"), m.cnic ?? t("notRecorded")],
              [
                t("emergency"),
                m.emergencyName && m.emergencyPhone ? (
                  <span key="e" className="flex items-center gap-2">
                    {m.emergencyName}
                    <a
                      href={telHref(m.emergencyPhone)}
                      className="text-muted-foreground inline-flex items-center gap-1 text-xs hover:underline"
                    >
                      <Phone aria-hidden="true" className="size-3" />
                      {m.emergencyPhone}
                    </a>
                  </span>
                ) : (
                  t("notRecorded")
                ),
              ],
              [t("dob"), date(m.dob)],
              [t("gender"), t(`genders.${m.gender}`)],
              ...(login
                ? ([
                    [
                      t("login"),
                      <span
                        key="l"
                        className="flex flex-wrap items-center gap-3"
                      >
                        {t(`loginStatuses.${login.status}`)}
                        <Link
                          href={`/roles?view=people&staff=${id}`}
                          className="text-primary text-xs hover:underline"
                        >
                          {t("manageLogin")}
                        </Link>
                        {login.status === "none" &&
                        m.status !== "former" &&
                        can("users.manage") ? (
                          <Link
                            href={`/roles?invite=1&staff=${id}`}
                            className="text-primary text-xs hover:underline"
                          >
                            {t("inviteToApp")}
                          </Link>
                        ) : null}
                      </span>,
                    ],
                  ] as [string, React.ReactNode][])
                : []),
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("yearTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {p.today ? (
            <p className="flex items-center gap-2 text-sm">
              {t("today")} <StatusBadge status={p.today} />
              {p.coveredBy ? (
                <span className="text-muted-foreground">
                  {t("coveredBy", { name: p.coveredBy })}
                </span>
              ) : null}
            </p>
          ) : null}
          <Facts
            rows={[
              [
                t("rate"),
                p.year.rate === null
                  ? "—"
                  : format.number(p.year.rate, {
                      style: "percent",
                      maximumFractionDigits: 0,
                    }),
              ],
              [t("present"), n(p.year.present)],
              [t("late"), n(p.year.late)],
              [t("absent"), n(p.year.absent)],
              [t("leave"), n(p.year.leave)],
              [t("schoolDays"), n(p.year.schoolDays)],
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export async function EmploymentTab({ id }: Props) {
  const [m, t, td, te, format, audit, names] = await Promise.all([
    getMember(id, scope),
    getTranslations("Staff.profile.employment"),
    getTranslations("Staff.directory"),
    getTranslations("Staff.end"),
    getFormatter(),
    getStaffAudit(id),
    getStaffNames(),
  ]);
  if (!m) notFound();
  const date = dateFmt(format);
  const years =
    (Date.parse(m.endedOn ?? "2026-12-12") - Date.parse(m.joinedOn)) /
    (365.25 * 86_400_000);
  const when = (iso: string) =>
    format.dateTime(new Date(iso), {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Karachi",
    });
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Facts
            rows={[
              [t("designation"), m.designation],
              [t("department"), m.department],
              [t("category"), td(`categories.${m.category}`)],
              [t("type"), td(`types.${m.employmentType}`)],
              [t("joined"), date(m.joinedOn)],
              [
                t("service"),
                t("years", { count: Math.max(0, Math.floor(years)) }),
              ],
              ...(m.contractEndsOn
                ? ([[t("contractEnds"), date(m.contractEndsOn)]] as [
                    string,
                    React.ReactNode,
                  ][])
                : []),
              [t("qualification"), m.qualification],
              [t("experience"), t("years", { count: m.experienceYears })],
              ...(can("staff.view_salary")
                ? ([
                    [
                      t("salary"),
                      t("money", {
                        amount: format.number(Math.trunc(m.salaryPaisa / 100)),
                      }),
                    ],
                  ] as [string, React.ReactNode][])
                : []),
              ...(m.status === "former" && m.endedOn && m.endReason
                ? ([
                    [t("ended"), date(m.endedOn)],
                    [t("endReason"), te(`reasons.${m.endReason}` as never)],
                    [t("endNotes"), m.endNotes],
                  ] as [string, React.ReactNode][])
                : []),
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("history")}</CardTitle>
        </CardHeader>
        <CardContent>
          {audit.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noHistory")}</p>
          ) : (
            <ul className="grid gap-3 text-sm">
              {audit.map((e) => (
                <li key={e.id} className="grid">
                  <span>
                    {t(`audit.${e.action}`, {
                      ...e.data,
                      ...(e.data.date ? { date: date(e.data.date) } : {}),
                      // Corrections carry two statuses; leave events carry two dates.
                      ...(e.data.from
                        ? e.action === "attendance_corrected"
                          ? {
                              from: td(`todayOptions.${e.data.from}` as never),
                              to: td(`todayOptions.${e.data.to}` as never),
                            }
                          : { from: date(e.data.from), to: date(e.data.to!) }
                        : {}),
                      ...(e.data.reason
                        ? { reason: te(`reasons.${e.data.reason}` as never) }
                        : {}),
                    })}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {t("by", {
                      name:
                        e.by === "owner"
                          ? t("owner")
                          : (names.get(e.by) ?? e.by),
                      when: when(e.at),
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export async function TeachingTab({ id }: Props) {
  const [teaching, m, t, format] = await Promise.all([
    getTeaching(id),
    getMember(id, scope),
    getTranslations("Staff.profile.teaching"),
    getFormatter(),
  ]);
  if (!teaching || !m) notFound();
  const n = (v: number) => format.number(v);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("workload")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-2xl font-semibold tabular-nums">
              {n(teaching.weeklyPeriods)}
            </span>
            {t("perWeek")}
            <Badge
              variant={
                teaching.status === "over"
                  ? "destructive"
                  : teaching.status === "ok"
                    ? "secondary"
                    : "outline"
              }
            >
              {t(`status.${teaching.status}`, {
                min: teaching.min,
                max: teaching.max,
              })}
            </Badge>
          </p>
          <ul className="grid grid-cols-6 gap-2 text-center text-xs">
            {teaching.byDay.map((d) => (
              <li key={d.day} className="bg-muted/50 rounded-lg p-2">
                <span className="text-muted-foreground block">
                  {t(`days.${d.day}` as never)}
                </span>
                <span className="text-base font-semibold tabular-nums">
                  {n(d.periods)}
                </span>
              </li>
            ))}
          </ul>
          <Facts
            rows={[
              [
                t("classTeacher"),
                teaching.classTeacherOf.length > 0
                  ? teaching.classTeacherOf.map((s) => s.label).join(", ")
                  : t("none"),
              ],
              [
                t("canTeach"),
                m.subjects.length > 0 ? m.subjects.join(", ") : t("none"),
              ],
            ]}
          />
          <Link
            href="/timetable?view=teacher"
            className="text-primary text-sm hover:underline"
          >
            {t("openTimetable")}
          </Link>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("lessons")}</CardTitle>
        </CardHeader>
        <CardContent>
          {teaching.lessons.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noLessons")}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t("section")}</TableHead>
                  <TableHead scope="col">{t("subject")}</TableHead>
                  <TableHead scope="col" className="text-end">
                    {t("periods")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teaching.lessons.map((l) => (
                  <TableRow key={`${l.sectionId}-${l.subject}`}>
                    <TableCell>{l.label}</TableCell>
                    <TableCell>{l.subject}</TableCell>
                    <TableCell className="text-end tabular-nums">
                      {n(l.periods)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const MONTH = /^\d{4}-\d{2}$/;

export async function AttendanceTab({ id, params }: Props) {
  const asked = Array.isArray(params.month) ? params.month[0] : params.month;
  const month = asked && MONTH.test(asked) ? asked : "2026-12";
  const [days, p, t, format] = await Promise.all([
    getStaffMonth(id, month),
    getProfile(id, scope),
    getTranslations("Staff.profile.attendance"),
    getFormatter(),
  ]);
  if (!p) notFound();
  const shift = (by: number) =>
    new Date(
      Date.UTC(
        Number(month.slice(0, 4)),
        Number(month.slice(5, 7)) - 1 + by,
        1,
      ),
    )
      .toISOString()
      .slice(0, 7);
  const first = YEAR_START.slice(0, 7);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          {format.dateTime(new Date(`${month}-01T12:00:00Z`), {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
          <span className="flex gap-3 text-sm font-normal">
            {month > first ? (
              <Link
                href={`${profileHref(id, "attendance")}&month=${shift(-1)}`}
                className="text-primary hover:underline"
                scroll={false}
              >
                {t("previous")}
              </Link>
            ) : null}
            {month < "2026-12" ? (
              <Link
                href={`${profileHref(id, "attendance")}&month=${shift(1)}`}
                className="text-primary hover:underline"
                scroll={false}
              >
                {t("next")}
              </Link>
            ) : null}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {days.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("none")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t("date")}</TableHead>
                <TableHead scope="col">{t("status")}</TableHead>
                <TableHead scope="col">{t("note")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map((d) => (
                <TableRow key={d.date}>
                  <TableCell className="tabular-nums">
                    {format.dateTime(new Date(`${d.date}T12:00:00Z`), {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      timeZone: "UTC",
                    })}
                  </TableCell>
                  <TableCell>
                    {d.status ? <StatusBadge status={d.status} /> : null}
                    {d.edited ? (
                      <Badge variant="outline">{t("edited")}</Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {d.leaveId ? <RequestLink id={d.leaveId} /> : d.note}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export async function LeaveTab({ id }: Props) {
  const [data, t, tl, format] = await Promise.all([
    getStaffLeave(id),
    getTranslations("Staff.profile.leave"),
    getTranslations("Staff.leave"),
    getFormatter(),
  ]);
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("balances")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t("type")}</TableHead>
                <TableHead scope="col" className="text-end">
                  {t("allowed")}
                </TableHead>
                <TableHead scope="col" className="text-end">
                  {t("used")}
                </TableHead>
                <TableHead scope="col" className="text-end">
                  {t("waiting")}
                </TableHead>
                <TableHead scope="col" className="text-end">
                  {t("left")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.balances.map((b) => (
                <TableRow key={b.type}>
                  <TableCell>{tl(`types.${b.type}`)}</TableCell>
                  <TableCell className="text-end tabular-nums">
                    {b.allowed === null ? t("unlimited") : b.allowed}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {b.used}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {b.pending}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {LEAVE_POLICY[b.type] === null
                      ? "—"
                      : Math.max(0, (b.allowed ?? 0) - b.used)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("requests")}</CardTitle>
        </CardHeader>
        <CardContent>
          {data.requests.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("none")}</p>
          ) : (
            <ul className="grid gap-3 text-sm">
              {data.requests.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="grid">
                    <span>
                      {tl(`types.${r.type}`)} ·{" "}
                      {r.from === r.to
                        ? date(r.from)
                        : `${date(r.from)} – ${date(r.to)}`}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      {tl("days", { count: r.days })} ·{" "}
                      {tl(`statuses.${r.status}`)}
                    </span>
                  </span>
                  <RequestLink id={r.id} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
