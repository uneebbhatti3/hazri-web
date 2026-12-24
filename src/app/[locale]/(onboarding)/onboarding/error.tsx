"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** The saved state could not be read. Retry asks for it again. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("Onboarding.error");
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert aria-hidden="true" className="text-danger" />
        </EmptyMedia>
        <EmptyTitle>{t("title")}</EmptyTitle>
        <EmptyDescription>{t("description")}</EmptyDescription>
      </EmptyHeader>
      <Button variant="outline" onClick={reset}>
        {t("retry")}
      </Button>
    </Empty>
  );
}
