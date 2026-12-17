import { TriangleAlert } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Link } from "@/i18n/navigation";
import { getStudent } from "@/lib/mock/students";

import { initials } from "../../lib/params";
import { scope } from "../cards/scope";

import { ProfileActions } from "./profile-actions";

/** Name, admission number, class, status and the actions. A withdrawn student shows a banner instead of most actions. */
export async function ProfileHeader({ id }: { id: string }) {
  const [s, t, tn, format] = await Promise.all([
    getStudent(id, scope),
    getTranslations("Students.profile"),
    getTranslations("AppNav"),
    getFormatter(),
  ]);
  if (!s) notFound();
  const active = s.status === "active";
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const row = {
    id: s.id,
    name: s.name,
    sectionId: s.sectionId,
    sectionLabel: s.sectionLabel,
    roll: s.roll,
    duesPaisa: s.duesPaisa,
    overdueDays: s.overdueDays,
    guardianName: s.guardianName,
    guardianPhone: s.guardianPhone,
  };

  return (
    <header className="grid gap-4">
      <Breadcrumb className="print:hidden">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/dashboard" />}>
              {tn("dashboard")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/students" />}>
              {tn("students")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{s.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {s.withdrawal ? (
        <div
          role="status"
          className="border-warning/40 flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <TriangleAlert
            aria-hidden="true"
            className="text-warning mt-0.5 size-4 shrink-0"
          />
          <p>
            {t("withdrawnBanner", {
              date: date(s.withdrawal.date),
              reason: t(`reasons.${s.withdrawal.reason}`),
            })}
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="text-lg">
              {initials(s.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <h1 className="text-2xl font-semibold">{s.name}</h1>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span>{s.admissionNo}</span>
              <span>{s.sectionLabel}</span>
              <span>{t("roll", { roll: s.roll })}</span>
              <span>{t("admitted", { date: date(s.admittedOn) })}</span>
              <Badge variant="outline" className="rounded-md">
                {t(`status.${active ? "active" : "withdrawn"}`)}
              </Badge>
            </p>
          </div>
        </div>
        <ProfileActions row={row} active={active} />
      </div>
    </header>
  );
}
