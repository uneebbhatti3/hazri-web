import { Check, Minus } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@/i18n/navigation";
import { getMatrix } from "@/lib/mock/roles";
import {
  MODULES,
  REGISTRY,
  messageKey,
  type PermissionModule,
} from "@/lib/mock/roles-shared";
import { SearchX } from "lucide-react";

import { rolesHref, type MatrixFilters } from "../../lib/params";

import { MatrixToolbar } from "./matrix-toolbar";

/** Permissions by module down the side, roles across the top. Read-only; a cell opens the role at that permission. */
export async function MatrixView({ filters }: { filters: MatrixFilters }) {
  const [m, t, tp, tr] = await Promise.all([
    getMatrix(),
    getTranslations("Roles.matrix"),
    getTranslations("Roles.permissions"),
    getTranslations("Roles.roles"),
  ]);
  if (!m) return null;
  const label = (key: string) => tp(`${messageKey(key)}.label` as never);
  const q = filters.mq.trim().toLowerCase();
  const holds = (roleId: string, key: string) =>
    m.granted[roleId]?.includes(key as never) ?? false;
  const rows = REGISTRY.filter((e) => {
    if (filters.module !== "all" && e.module !== filters.module) return false;
    if (filters.sensitive && !e.sensitive) return false;
    if (filters.differ) {
      const all = m.roles.map((r) => holds(r.id, e.key));
      if (all.every(Boolean) || all.every((x) => !x)) return false;
    }
    return !q || label(e.key).toLowerCase().includes(q) || e.key.includes(q);
  });
  const roleName = (r: (typeof m.roles)[number]) =>
    r.kind === "system" ? tr(`systemNames.${r.id}` as never) : r.name;
  const modules = MODULES.filter((mod) => rows.some((r) => r.module === mod));
  return (
    <div className="grid gap-3">
      <MatrixToolbar
        filters={filters}
        roles={m.roles.map((r) => ({
          id: r.id,
          name: roleName(r),
          people: r.people,
        }))}
        granted={m.granted}
        permissions={REGISTRY.map((e) => ({ key: e.key, label: label(e.key) }))}
        csv={{
          header: [t("permission"), t("key"), ...m.roles.map(roleName)],
          rows: REGISTRY.map((e) => [
            label(e.key),
            e.key,
            ...m.roles.map((r) => (holds(r.id, e.key) ? t("yes") : t("no"))),
          ]),
        }}
      />
      {rows.length === 0 ? (
        <CardEmpty
          title={t("title")}
          heading={t("noResultsTitle")}
          description={t("noResultsDescription")}
          icon={SearchX}
        />
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <Table>
              <TableHeader className="bg-card sticky top-0 z-10">
                <TableRow>
                  <TableHead
                    scope="col"
                    className="bg-card sticky start-0 z-20 min-w-64"
                  >
                    {t("permission")}
                  </TableHead>
                  {m.roles.map((r) => (
                    <TableHead key={r.id} scope="col" className="text-center">
                      <span className="block">{roleName(r)}</span>
                      <span className="text-muted-foreground block text-xs font-normal">
                        {t("people", { count: r.people })}
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
                <TableRow>
                  <TableHead
                    scope="row"
                    className="bg-card sticky start-0 z-20 font-normal"
                  >
                    {t("dataScope")}
                  </TableHead>
                  {m.roles.map((r) => (
                    <TableCell
                      key={r.id}
                      className="text-muted-foreground text-center text-xs"
                    >
                      {tr(`scope.${r.scope}` as never)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {modules.flatMap((mod: PermissionModule) => [
                  <TableRow
                    key={`h-${mod}`}
                    className="bg-muted/50 hover:bg-muted/50"
                  >
                    <TableCell
                      colSpan={m.roles.length + 1}
                      className="bg-muted/50 sticky start-0 font-medium"
                    >
                      {tp(`modules.${mod}` as never)}
                    </TableCell>
                  </TableRow>,
                  ...rows
                    .filter((e) => e.module === mod)
                    .map((e) => (
                      <TableRow key={e.key}>
                        <TableHead
                          scope="row"
                          className="bg-card sticky start-0 z-10 font-normal whitespace-normal"
                        >
                          <span className="flex flex-wrap items-center gap-2">
                            {label(e.key)}
                            {e.sensitive ? (
                              <Badge variant="outline">{tp("sensitive")}</Badge>
                            ) : null}
                          </span>
                          <span className="text-muted-foreground block text-xs">
                            {e.key}
                          </span>
                        </TableHead>
                        {m.roles.map((r) => {
                          const yes = holds(r.id, e.key);
                          return (
                            <TableCell key={r.id} className="text-center">
                              <Link
                                href={rolesHref({ role: r.id, perm: e.key })}
                                className="focus-visible:ring-ring hover:bg-muted inline-flex size-8 items-center justify-center rounded-md focus-visible:ring-2 focus-visible:outline-none"
                                scroll={false}
                              >
                                {yes ? (
                                  <Check
                                    aria-hidden="true"
                                    className="text-success size-4"
                                  />
                                ) : (
                                  <Minus
                                    aria-hidden="true"
                                    className="text-muted-foreground size-4"
                                  />
                                )}
                                <span className="sr-only">
                                  {t(yes ? "cellYes" : "cellNo", {
                                    role: roleName(r),
                                    permission: label(e.key),
                                  })}
                                </span>
                              </Link>
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    )),
                ])}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
