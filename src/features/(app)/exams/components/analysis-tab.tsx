import { getFormatter, getTranslations } from "next-intl/server";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { analysis } from "@/lib/mock/exams";
import { TOP_COUNT } from "@/lib/mock/exams-shared";

import { getActor } from "../server/actor";
import { simulate } from "../server/simulate";

/** Pass rate, grades, sections, subjects, top performers and students who need attention. Owner and principal only. */
export async function AnalysisTab({ id }: { id: string }) {
  await simulate();
  const [t, format] = await Promise.all([
    getTranslations("Exams.analysis"),
    getFormatter(),
  ]);
  const a = analysis(getActor(), id);
  const n = (v: number) => format.number(v, { maximumFractionDigits: 1 });
  const rate = (v: number) =>
    format.number(v, { style: "percent", maximumFractionDigits: 1 });
  const pct = (v: number) =>
    format.number(v / 100, { style: "percent", maximumFractionDigits: 1 });
  const delta = (v: number) =>
    format.number(v, { signDisplay: "exceptZero", maximumFractionDigits: 1 });

  const stat = (label: string, value: string, note?: string) => (
    <Card key={label}>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      {note ? (
        <CardContent className="text-muted-foreground text-sm">
          {note}
        </CardContent>
      ) : null}
    </Card>
  );
  const maxGrade = Math.max(1, ...a.grades.map((g) => g.count));

  return (
    <div className="grid gap-4 [&>*]:min-w-0">
      {a.missing > 0 ? (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {t("provisional", { count: n(a.missing) })}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stat(
          t("passRate"),
          rate(a.passRate),
          a.previous
            ? t("vsPrevious", {
                name: a.previous.name,
                change: delta((a.passRate - a.previous.passRate) * 100),
              })
            : undefined,
        )}
        {stat(
          t("average"),
          pct(a.average),
          a.previous
            ? t("vsPrevious", {
                name: a.previous.name,
                change: delta(a.average - a.previous.average),
              })
            : undefined,
        )}
        {stat(t("passedFailed"), `${n(a.passed)} / ${n(a.failed)}`)}
        {stat(
          t("appeared"),
          n(a.appeared),
          t("absentNote", { count: n(a.absent) }),
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardHeader>
            <CardTitle>{t("gradesTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2">
              {a.grades.map((g) => (
                <li
                  key={g.grade}
                  className="grid grid-cols-[3rem_minmax(0,1fr)_3rem] items-center gap-3 text-sm"
                >
                  <span className="font-medium">{g.grade}</span>
                  <Progress
                    value={(g.count / maxGrade) * 100}
                    aria-label={t("gradeCount", {
                      grade: g.grade,
                      count: n(g.count),
                    })}
                  />
                  <span className="text-end tabular-nums">{n(g.count)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("subjectsTitle")}</CardTitle>
            <CardDescription>{t("subjectsDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("subject")}</TableHead>
                  <TableHead className="text-end">{t("average")}</TableHead>
                  <TableHead className="text-end">{t("passRate")}</TableHead>
                  <TableHead className="text-end">{t("highLow")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {a.subjects.map((s) => (
                  <TableRow key={s.subject}>
                    <TableCell className="font-medium">
                      {s.subject}
                      {s.weak ? (
                        <span className="text-warning ms-2 text-xs">
                          {t("weak")}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {pct(s.average)}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {rate(s.rate)}
                    </TableCell>
                    <TableCell className="text-end tabular-nums">
                      {n(s.highest)} / {n(s.lowest)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("sectionsTitle")}</CardTitle>
          <CardDescription>{t("sectionsDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("section")}</TableHead>
                <TableHead className="text-end">{t("appeared")}</TableHead>
                <TableHead className="text-end">{t("passed")}</TableHead>
                <TableHead className="text-end">{t("passRate")}</TableHead>
                <TableHead className="text-end">{t("average")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {a.sections.map((s) => (
                <TableRow key={s.sectionId}>
                  <TableCell className="font-medium">
                    {s.label}
                    {s.low ? (
                      <span className="text-warning ms-2 text-xs">
                        {t("low")}
                      </span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {n(s.appeared)}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {n(s.passed)}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {rate(s.rate)}
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {pct(s.average)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("topTitle", { count: n(TOP_COUNT) })}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {a.top.map((g) => (
            <Collapsible key={g.grade}>
              <CollapsibleTrigger className="w-full text-start text-sm font-medium underline-offset-4 hover:underline">
                {t("topClass", { grade: n(g.grade) })}
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ol className="grid gap-1 pt-2 text-sm">
                  {g.performers.map((p) => (
                    <li
                      key={p.pupilId}
                      className="flex flex-wrap justify-between gap-2"
                    >
                      <span>
                        {n(p.position)}. {p.name} · {p.sectionLabel}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {pct(p.percent)} · {p.grade}
                      </span>
                    </li>
                  ))}
                </ol>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("attentionTitle")}</CardTitle>
          <CardDescription>{t("attentionDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          {a.attention.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              {t("attentionNone")}
            </p>
          ) : (
            <ul className="grid gap-3 text-sm">
              {a.attention.map((s) => (
                <li
                  key={s.pupilId}
                  className="grid gap-0.5 border-b pb-3 last:border-b-0 last:pb-0"
                >
                  <span className="font-medium">
                    {s.name} · {s.sectionLabel}
                  </span>
                  <span>
                    {t("failedIn", { subjects: s.failed.join(", ") })}
                  </span>
                  <span className="text-muted-foreground">
                    {s.guardianName} · {s.guardianPhone}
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
