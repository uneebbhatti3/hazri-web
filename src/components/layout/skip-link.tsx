import { useTranslations } from "next-intl";

export function SkipLink({ targetId }: { targetId: string }) {
  const t = useTranslations("Common");

  return (
    <a
      href={`#${targetId}`}
      className="bg-foreground text-background sr-only z-40 rounded-md font-medium focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:px-4 focus:py-3"
    >
      {t("skipToContent")}
    </a>
  );
}
