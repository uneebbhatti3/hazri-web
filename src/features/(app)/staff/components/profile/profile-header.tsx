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
import { getProfile } from "@/lib/mock/staff";

import { initials, scope } from "../../lib/params";
import { StatusBadge } from "../status-badge";

import { ProfileActions } from "./profile-actions";

/** Name, role, today's status and the actions. A former member shows a banner with the reason. */
export async function ProfileHeader({ id }: { id: string }) {
  const [p, t, tn, te, format] = await Promise.all([
    getProfile(id, scope),
    getTranslations("Staff.profile"),
    getTranslations("AppNav"),
    getTranslations("Staff.end"),
    getFormatter(),
  ]);
  if (!p) notFound();
  const m = p.member;
  const date = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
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
            <BreadcrumbLink render={<Link href="/staff" />}>
              {tn("staff")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{m.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {m.status === "former" && m.endedOn && m.endReason ? (
        <div
          role="status"
          className="border-warning/40 flex items-start gap-2 rounded-lg border p-3 text-sm"
        >
          <TriangleAlert
            aria-hidden="true"
            className="text-warning mt-0.5 size-4 shrink-0"
          />
          <p>
            {t("formerBanner", {
              date: date(m.endedOn),
              reason: te(`reasons.${m.endReason}`),
            })}
            {m.endNotes ? ` ${m.endNotes}` : ""}
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarFallback className="text-lg">
              {initials(m.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <h1 className="text-2xl font-semibold">{m.name}</h1>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span>{m.designation}</span>
              <span>{m.department}</span>
              <span>{m.id}</span>
              {p.today ? <StatusBadge status={p.today} /> : null}
              {p.missing.length > 0 ? (
                <Badge variant="outline">{t("incomplete")}</Badge>
              ) : null}
            </p>
          </div>
        </div>
        <ProfileActions
          id={m.id}
          name={m.name}
          active={m.status === "active"}
          own={scope.staffId === m.id}
        />
      </div>
    </header>
  );
}
