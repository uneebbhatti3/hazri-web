import { ShieldPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { listRoles } from "@/lib/mock/roles";

import { NoCustomAction } from "./no-custom-action";
import { RoleCard } from "./role-card";

/** One card per role. */
export async function RolesView({ canManage }: { canManage: boolean }) {
  const [roles, t] = await Promise.all([
    listRoles(),
    getTranslations("Roles.roles"),
  ]);
  const custom = roles.filter((r) => r.kind === "custom").length;
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {roles.map((r) => (
          <RoleCard key={r.id} role={r} />
        ))}
      </div>
      {custom === 0 ? (
        <CardEmpty
          title={t("customTitle")}
          heading={t("noCustomTitle")}
          description={t("noCustomDescription")}
          icon={ShieldPlus}
        >
          {canManage ? <NoCustomAction /> : null}
        </CardEmpty>
      ) : null}
    </div>
  );
}
