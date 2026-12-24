import { useLocale } from "next-intl";

import {
  addressFor,
  nameFor,
  type SchoolBranding,
} from "@/lib/mock/school-profile-shared";

/** The logo, or a monogram of the short name when there is none. The logo is decorative: the name sits beside it. */
export function SchoolMark({
  school,
  className,
}: {
  school: Pick<SchoolBranding, "logo" | "shortName" | "name">;
  className?: string;
}) {
  const letters = (school.shortName || school.name)
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return school.logo ? (
    // eslint-disable-next-line @next/next/no-img-element -- an uploaded data URL, not an optimizable asset
    <img
      src={school.logo}
      alt=""
      className={`${className ?? ""} object-contain`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${className ?? ""} bg-primary-soft text-primary flex items-center justify-center text-sm font-semibold`}
    >
      {letters}
    </span>
  );
}

/**
 * The school's header on a document: logo, name, address, phone and email.
 * Anything not filled in is left out, so a school with only the required fields prints cleanly.
 */
export function SchoolLockup({
  school,
  align = "center",
}: {
  school: SchoolBranding;
  align?: "center" | "start";
}) {
  const locale = useLocale();
  const name = nameFor(school, locale);
  const address = addressFor(school, locale).join(", ");
  const contact = [school.phone, school.email].filter(Boolean).join(" · ");
  return (
    <div
      className={`flex items-center gap-3 ${align === "center" ? "justify-center text-center" : "text-start"}`}
    >
      {school.logo ? (
        <SchoolMark school={school} className="size-12 shrink-0" />
      ) : null}
      <div className="grid gap-0.5">
        <p className="text-lg leading-tight font-semibold">{name}</p>
        {school.tagline ? (
          <p className="text-muted-foreground text-xs">{school.tagline}</p>
        ) : null}
        {address ? <p className="text-xs">{address}</p> : null}
        {contact ? <p className="text-xs">{contact}</p> : null}
      </div>
    </div>
  );
}
