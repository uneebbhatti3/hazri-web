import { CalendarX } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRegister, getSectionDays } from "@/lib/mock/attendance";
import { getBranding } from "@/lib/mock/school-profile";

import { scope } from "../../lib/params";
import { BlankState } from "../blank-state";

import { RegisterGrid } from "./register-grid";
import { RegisterPickers } from "./register-pickers";

/** The monthly register for one section: paper-register grid with per-student and per-day totals. */
export async function RegisterView({
  section,
  month,
  date,
}: {
  section: string | null;
  month: string;
  date: string;
}) {
  const sections = await getSectionDays(
    date,
    { status: "all", range: "30d", sort: "section", dir: "asc" },
    scope,
  );
  const id = section ?? sections[0]?.id ?? null;
  const [register, t, school] = await Promise.all([
    id ? getRegister(id, month, scope) : null,
    getTranslations("Attendance.register"),
    getBranding(),
  ]);
  return (
    <Card id="register">
      <CardHeader className="gap-3 print:hidden">
        <CardTitle>{t("title")}</CardTitle>
        <RegisterPickers
          sections={sections.map((s) => ({ id: s.id, label: s.label }))}
          section={id}
          month={month}
        />
      </CardHeader>
      <CardContent>
        {!register ? (
          <BlankState
            icon={CalendarX}
            heading={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        ) : (
          <div className="grid gap-3">
            <style>{"@media print{@page{size:landscape;margin:10mm}}"}</style>
            <div className="hidden print:block">
              <p className="text-lg font-semibold">{school.name}</p>
              <p className="text-sm">
                {t("printTitle", {
                  label: register.label,
                  month: register.month,
                })}
              </p>
            </div>
            <RegisterGrid register={register} />
            <div className="hidden grid-cols-2 gap-8 pt-10 print:grid">
              <p className="border-t pt-1 text-sm">
                {t("classTeacher", { name: register.teacherName ?? "" })}
              </p>
              <p className="border-t pt-1 text-sm">{t("principal")}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
