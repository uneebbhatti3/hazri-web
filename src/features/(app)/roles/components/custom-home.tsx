import { getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_ROUTES } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { sessionAccess } from "@/lib/mock/access";

/** A minimal home for a custom role: a welcome and the pages the role can open. */
export async function CustomHome() {
  const [t, tn] = await Promise.all([
    getTranslations("Roles.home"),
    getTranslations("AppNav"),
  ]);
  const { granted, roleName } = sessionAccess();
  const set = new Set(granted);
  const links = APP_ROUTES.filter(
    (r) => r.href !== "/dashboard" && r.anyOf.some((p) => set.has(p)),
  );
  return (
    <div className="grid gap-4">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">
          {t("title", { role: roleName ?? "" })}
        </h1>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>{t("links")}</CardTitle>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("none")}</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {links.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="hover:bg-muted focus-visible:ring-ring block rounded-lg border p-3 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {tn(r.label as never)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
