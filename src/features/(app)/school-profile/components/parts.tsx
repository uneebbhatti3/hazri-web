import { CircleCheck } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { SchoolMark } from "@/components/(app)/school-lockup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { can, currentRoleId } from "@/config/permissions";
import { Link } from "@/i18n/navigation";
import {
  canEditSection,
  getAtGlance,
  getBranding,
  getCompleteness,
  getHistory,
  getSection,
} from "@/lib/mock/school-profile";

/** Logo and name, what kind of school and where, and a shortcut to the documents. */
export async function Header() {
  const role = currentRoleId;
  const [b, identity, t] = await Promise.all([
    getBranding(),
    getSection(role, "identity"),
    getTranslations("School"),
  ]);
  const kind = identity ? t(`types.${identity.type}`) : null;
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <SchoolMark school={b} className="size-14 shrink-0 rounded-lg" />
        <div className="grid gap-0.5">
          <h1 className="text-2xl font-semibold">{b.name}</h1>
          <p className="text-muted-foreground text-sm">
            {[kind, b.city].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <a
        href="#documents"
        className="text-primary text-sm font-medium underline-offset-4 hover:underline"
      >
        {t("documentsPreview")}
      </a>
    </header>
  );
}

/** How much of the profile is filled in, derived on every read. Each missing item opens its form. */
export async function Completeness() {
  const [c, t] = await Promise.all([
    getCompleteness(currentRoleId),
    getTranslations("School.completeness"),
  ]);
  if (!c) return null;
  const missing = c.items.filter((i) => !i.complete);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base">
          {t("title")}
          <span className="tabular-nums">
            {t("percent", { percent: c.percent })}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Progress value={c.percent} aria-label={t("title")} />
        {missing.length === 0 ? (
          <p className="flex items-center gap-2 text-sm">
            <CircleCheck aria-hidden="true" className="text-success size-4" />
            {t("done")}
          </p>
        ) : (
          <div className="grid gap-1">
            <p className="text-muted-foreground text-xs">{t("missing")}</p>
            <ul className="flex flex-wrap gap-2">
              {missing.map((i) => (
                <li key={i.id}>
                  {canEditSection(currentRoleId, i.section) ? (
                    <Link
                      href={`/school-profile?edit=${i.section}`}
                      className="hover:bg-muted rounded-md border px-2 py-1 text-sm"
                    >
                      {t(`items.${i.id}`)}
                    </Link>
                  ) : (
                    <span className="rounded-md border px-2 py-1 text-sm">
                      {t(`items.${i.id}`)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Sections, students, teachers and other staff, each linking to its own page. */
export async function Glance() {
  const [g, t, format] = await Promise.all([
    getAtGlance(currentRoleId),
    getTranslations("School.glance"),
    getFormatter(),
  ]);
  if (!g) return null;
  const items = [
    { key: "sections", href: "/classes", n: g.sections },
    { key: "students", href: "/students", n: g.students },
    { key: "teachers", href: "/staff", n: g.teachers },
    { key: "staff", href: "/staff", n: g.staff },
  ] as const;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((i) => (
        <li key={i.key}>
          <Link
            href={i.href}
            className="hover:bg-muted grid gap-1 rounded-xl border p-4"
          >
            <span className="text-2xl font-semibold tabular-nums">
              {format.number(i.n)}
            </span>
            <span className="text-muted-foreground text-sm">{t(i.key)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The latest changes to the school's record. Sensitive values are masked in the log itself. */
export async function History() {
  const [items, t, ts, format] = await Promise.all([
    getHistory(currentRoleId, 6),
    getTranslations("School.history"),
    getTranslations("School"),
    getFormatter(),
  ]);
  if (!items) return null;
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{t("title")}</CardTitle>
        {can("roles.view") ? (
          <Link
            href="/roles?view=activity&module=school"
            className="text-primary text-sm underline-offset-4 hover:underline"
          >
            {t("viewAll")}
          </Link>
        ) : null}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        ) : (
          <ol className="grid gap-3">
            {items.map((e) => (
              <li key={e.id} className="grid gap-1 text-sm">
                <p>
                  <span className="font-medium">{e.actorName}</span>{" "}
                  <span className="text-muted-foreground">
                    {ts(`sections.${e.section}` as never)} ·{" "}
                    {format.dateTime(new Date(e.at), {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZone: "Asia/Karachi",
                    })}
                  </span>
                </p>
                <ul className="text-muted-foreground grid gap-0.5 text-xs">
                  {e.changes.map((c) => (
                    <li key={c.field}>
                      {ts(`fields.${c.field}` as never)}: {c.before || "—"} →{" "}
                      {c.after || "—"}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
