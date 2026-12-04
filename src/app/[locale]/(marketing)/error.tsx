"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const t = useTranslations("Errors");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-5 px-5 py-20 sm:px-8">
      <h1 className="title-heading">{t("title")}</h1>
      <p className="text-lead">{t("body")}</p>
      <Button size="touch" onClick={() => retry()}>
        {t("retry")}
      </Button>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center underline underline-offset-4"
      >
        {t("home")}
      </Link>
    </div>
  );
}
