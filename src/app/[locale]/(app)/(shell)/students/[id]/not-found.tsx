import { UserX } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("Students.profile");
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <UserX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{t("notFoundTitle")}</EmptyTitle>
        <EmptyDescription>{t("notFoundDescription")}</EmptyDescription>
      </EmptyHeader>
      <Button variant="outline" render={<Link href="/students" />}>
        {t("backToStudents")}
      </Button>
    </Empty>
  );
}
