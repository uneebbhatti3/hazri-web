import { getFormatter, getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { currentRoleId } from "@/config/permissions";
import { getSection } from "@/lib/mock/school-profile";
import {
  maskTail,
  type SectionData,
  type SectionId,
} from "@/lib/mock/school-profile-shared";

import { EditButton } from "./edit-button";
import { Reveal } from "./reveal";

type Row = { label: string; value: React.ReactNode };

function Shell({
  id,
  title,
  rows,
  children,
}: {
  id: SectionId;
  title: string;
  rows: Row[];
  children?: React.ReactNode;
}) {
  return (
    <Card id={id} aria-labelledby={`h-${id}`}>
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle id={`h-${id}`} className="text-base">
          {title}
        </CardTitle>
        <EditButton section={id} label={title} />
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.label} className="grid gap-0.5">
              <dt className="text-muted-foreground text-xs">{r.label}</dt>
              <dd className="text-sm break-words">{r.value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </CardContent>
    </Card>
  );
}

/** One section of the school's record. A role without its key never reaches this: the page leaves it out. */
export async function SectionCard({ id }: { id: SectionId }) {
  const [data, t, format] = await Promise.all([
    getSection(currentRoleId, id),
    getTranslations("School"),
    getFormatter(),
  ]);
  if (!data) return null;
  const none = <span className="text-muted-foreground">{t("notSet")}</span>;
  const v = (x: string | number | null | undefined) =>
    x === null || x === undefined || x === "" ? none : String(x);
  const ltr = (x: string) =>
    x ? (
      <span dir="ltr" className="tabular-nums">
        {x}
      </span>
    ) : (
      none
    );
  const title = t(`sections.${id}` as never);
  const f = (k: string) => t(`fields.${k}` as never);
  const day = (iso: string) =>
    format.dateTime(new Date(`${iso}T12:00:00Z`), {
      dateStyle: "medium",
      timeZone: "UTC",
    });

  if (id === "identity") {
    const d = data as SectionData["identity"];
    return (
      <Shell
        id={id}
        title={title}
        rows={[
          { label: f("nameEn"), value: v(d.nameEn) },
          {
            label: f("nameUr"),
            value: d.nameUr ? <span dir="rtl">{d.nameUr}</span> : none,
          },
          { label: f("shortName"), value: v(d.shortName) },
          { label: f("tagline"), value: v(d.tagline) },
          { label: f("logo"), value: d.logo ? t("logoSet") : none },
          {
            label: f("establishedYear"),
            value: d.establishedYear
              ? format.number(d.establishedYear, { useGrouping: false })
              : none,
          },
          { label: f("type"), value: t(`types.${d.type}`) },
          { label: f("genderMix"), value: t(`gender.${d.genderMix}`) },
          { label: f("medium"), value: t(`media.${d.medium}`) },
        ]}
      />
    );
  }
  if (id === "contact") {
    const d = data as SectionData["contact"];
    return (
      <Shell
        id={id}
        title={title}
        rows={[
          {
            label: f("addressEn"),
            value: d.addressEn.length ? d.addressEn.join(", ") : none,
          },
          {
            label: f("addressUr"),
            value: d.addressUr.length ? (
              <span dir="rtl">{d.addressUr.join("، ")}</span>
            ) : (
              none
            ),
          },
          { label: f("area"), value: v(d.area) },
          { label: f("city"), value: v(d.city) },
          { label: f("province"), value: t(`provinces.${d.province}`) },
          { label: f("postalCode"), value: v(d.postalCode) },
          { label: f("phone"), value: ltr(d.phone) },
          { label: f("phone2"), value: ltr(d.phone2) },
          { label: f("whatsapp"), value: ltr(d.whatsapp) },
          { label: f("email"), value: ltr(d.email) },
          { label: f("website"), value: ltr(d.website) },
          { label: f("officeHours"), value: v(d.officeHours) },
        ]}
      />
    );
  }
  if (id === "leadership") {
    const d = data as SectionData["leadership"];
    return (
      <Shell
        id={id}
        title={title}
        rows={[
          { label: f("owner"), value: v(d.owner) },
          { label: f("principal"), value: v(d.principal) },
          {
            label: f("principalTitle"),
            value: t(`titles.${d.principalTitle}`),
          },
          {
            label: f("signatoryName"),
            value: d.signatoryName || t("sameAsPrincipal"),
          },
          {
            label: f("signatoryTitle"),
            value: d.signatoryTitle
              ? t(`titles.${d.signatoryTitle}`)
              : t("sameAsPrincipal"),
          },
          { label: f("vicePrincipal"), value: v(d.vicePrincipal) },
        ]}
      />
    );
  }
  if (id === "academic") {
    const d = data as SectionData["academic"];
    return (
      <Shell
        id={id}
        title={title}
        rows={[
          {
            label: f("levels"),
            value: d.levels.map((l) => t(`levels.${l}`)).join(", "),
          },
          {
            label: t("classes"),
            value: t("classesRange", {
              from: format.number(d.classesFrom),
              to: format.number(d.classesTo),
            }),
          },
          {
            label: f("startMonth"),
            value: t(`months.${d.startMonth}` as never),
          },
          {
            label: f("offDays"),
            value: d.offDays.length
              ? d.offDays.map((x) => t(`days.${x}` as never)).join(", ")
              : none,
          },
        ]}
      >
        {d.terms.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="text-muted-foreground pb-1 text-start text-xs">
                {f("terms")}
              </caption>
              <thead>
                <tr className="text-muted-foreground text-xs">
                  <th scope="col" className="py-1 pe-3 text-start font-medium">
                    {t("termHeading")}
                  </th>
                  <th scope="col" className="py-1 pe-3 text-start font-medium">
                    {t("termStart")}
                  </th>
                  <th scope="col" className="py-1 text-start font-medium">
                    {t("termEnd")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {d.terms.map((term) => (
                  <tr key={term.id} className="border-t">
                    <th
                      scope="row"
                      className="py-1.5 pe-3 text-start font-medium"
                    >
                      {term.name}
                    </th>
                    <td className="py-1.5 pe-3">{day(term.start)}</td>
                    <td className="py-1.5">{day(term.end)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">{t("noTerms")}</p>
        )}
      </Shell>
    );
  }
  if (id === "registration") {
    const d = data as SectionData["registration"];
    return (
      <Shell
        id={id}
        title={title}
        rows={[
          {
            label: f("registrationNo"),
            value: d.registrationNo ? (
              <Reveal
                section="registration"
                field="registrationNo"
                label={f("registrationNo")}
                masked={maskTail(d.registrationNo)}
              />
            ) : (
              none
            ),
          },
          { label: f("authority"), value: v(d.authority) },
          { label: f("board"), value: t(`boards.${d.board}`) },
          { label: f("boardCode"), value: ltr(d.boardCode) },
          {
            label: f("ntn"),
            value: d.ntn ? (
              <Reveal
                section="registration"
                field="ntn"
                label={f("ntn")}
                masked={maskTail(d.ntn)}
              />
            ) : (
              none
            ),
          },
        ]}
      />
    );
  }
  const d = data as SectionData["bank"];
  return (
    <Shell
      id={id}
      title={title}
      rows={[
        { label: f("bankName"), value: v(d.bankName) },
        { label: f("branch"), value: v(d.branch) },
        { label: f("accountTitle"), value: v(d.accountTitle) },
        {
          label: f("accountNo"),
          value: d.accountNo ? (
            <Reveal
              section="bank"
              field="accountNo"
              label={f("accountNo")}
              masked={maskTail(d.accountNo)}
            />
          ) : (
            none
          ),
        },
        { label: f("instruction"), value: v(d.instruction) },
      ]}
    />
  );
}
