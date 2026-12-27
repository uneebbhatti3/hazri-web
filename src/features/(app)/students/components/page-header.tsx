import { getTranslations } from "next-intl/server";

import { HeaderActions } from "./header-actions";

/** Title, one line of context and the actions. Renders without waiting for data. */
export async function PageHeader() {
  const t = await getTranslations("Students");
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </div>
      <HeaderActions />
    </header>
  );
}
