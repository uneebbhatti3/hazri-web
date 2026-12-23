import { Megaphone, SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { CardEmpty } from "@/components/(app)/card-empty";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { getCreators, listNotices } from "@/lib/mock/notices";
import { DEFAULT_FILTERS, type Filters } from "@/lib/mock/notices-shared";

import { NewNoticeButton } from "./new-notice-button";
import { NoticesTable } from "./notices-table";
import { Toolbar } from "./toolbar";

const isDefault = (f: Filters) =>
  !f.q &&
  !f.status &&
  !f.category &&
  !f.audience &&
  !f.priority &&
  !f.from &&
  !f.to &&
  !f.by;

/** The notices table: the toolbar and one page of notices for the filters in the URL. */
export async function NoticesView({ filters }: { filters: Filters }) {
  const [data, creators, t] = await Promise.all([
    listNotices(filters),
    getCreators(),
    getTranslations("Notices.table"),
  ]);
  const none = data.total === 0;
  return (
    <div id="list" className="grid scroll-mt-4 gap-3">
      <Card>
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {none &&
          isDefault(filters) &&
          filters.page === DEFAULT_FILTERS.page ? (
            <CardEmpty
              title={t("title")}
              heading={t("emptyTitle")}
              description={t("emptyDescription")}
              icon={Megaphone}
            >
              <NewNoticeButton />
            </CardEmpty>
          ) : (
            <>
              <Toolbar filters={filters} creators={creators} />
              {none ? (
                <CardEmpty
                  title={t("title")}
                  heading={t("noResultsTitle")}
                  description={t("noResultsDescription")}
                  icon={SearchX}
                >
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/notices#list" />}
                  >
                    {t("clearFilters")}
                  </Button>
                </CardEmpty>
              ) : (
                <NoticesTable data={data} filters={filters} />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
