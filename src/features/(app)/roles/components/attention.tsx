import { CircleCheck, TriangleAlert } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getAttention } from "@/lib/mock/roles";

/** What needs the owner's eye: one owner, unused accounts, old invitations. */
export async function Attention() {
  const [items, t, f] = await Promise.all([
    getAttention(),
    getTranslations("Roles.attention"),
    getFormatter(),
  ]);
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <CircleCheck aria-hidden="true" className="text-success size-4" />
            {t("none")}
          </p>
        ) : (
          <ul className="grid gap-2">
            {items.map((i) => (
              <li key={i.key}>
                <Link
                  href={i.href}
                  className="hover:bg-muted focus-visible:ring-ring flex items-start gap-2 rounded-lg p-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                >
                  <TriangleAlert
                    aria-hidden="true"
                    className="text-warning mt-0.5 size-4 shrink-0"
                  />
                  <span>{t(i.key, { count: f.number(i.count) })}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
