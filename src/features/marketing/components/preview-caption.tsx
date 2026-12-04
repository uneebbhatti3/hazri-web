import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/** Required under every code-built product preview. */
export function PreviewCaption({ className }: { className?: string }) {
  const t = useTranslations("Preview");

  return (
    <p className={cn("text-muted-foreground mt-3 text-sm", className)}>
      {t("caption")}
    </p>
  );
}
