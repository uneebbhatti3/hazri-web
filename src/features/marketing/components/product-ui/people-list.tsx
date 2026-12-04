import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { STAFF, STUDENTS } from "../../fixtures/product";

import { Avatar } from "./avatar";

/** The students list with guardians, or the staff list with roles. */
export function PeopleList({
  kind,
  className,
}: {
  kind: "students" | "staff";
  className?: string;
}) {
  const t = useTranslations("Product");
  const d = useTranslations("Product.directory");

  return (
    <div
      className={cn(
        "bg-background text-foreground shadow-float w-full overflow-hidden rounded-xl border text-start",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <p className="text-sm font-semibold">{d(`${kind}Title`)}</p>
        <span className="bg-primary-soft text-primary rounded-full px-2.5 py-1 text-xs font-medium">
          {d(`${kind}Count`)}
        </span>
      </div>
      <ul className="divide-y">
        {kind === "students"
          ? STUDENTS.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={t(`people.${s.id}`)} tone={i} />
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="truncate text-sm font-medium">
                    {t(`people.${s.id}`)}
                  </span>
                  <span className="text-muted-foreground truncate text-xs">
                    {d("guardian", { name: d(`guardians.${s.guardian}`) })}
                  </span>
                </span>
                <span className="text-muted-foreground hidden text-xs tabular-nums sm:inline">
                  <bdi dir="ltr">{s.admission}</bdi>
                </span>
                <span className="bg-muted rounded-md px-2 py-1 text-xs font-medium">
                  {t("className", { name: s.className })}
                </span>
              </li>
            ))
          : STAFF.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar name={t(`people.${s.id}`)} tone={i} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {t(`people.${s.id}`)}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-medium",
                    s.role === "principal"
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary-soft text-primary",
                  )}
                >
                  {d(`roles.${s.role}`)}
                </span>
              </li>
            ))}
      </ul>
    </div>
  );
}
