"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useStaffActions } from "./actions-provider";

/** Opens a leave request's detail over the current view. */
export function RequestLink({
  id,
  children,
  variant = "link",
}: {
  id: string;
  children?: React.ReactNode;
  variant?: "link" | "outline";
}) {
  const t = useTranslations("Staff.leave");
  const { openRequest, preload } = useStaffActions();
  return (
    <Button
      variant={variant}
      size={variant === "outline" ? "sm" : "default"}
      onClick={() => openRequest(id)}
      onPointerEnter={() => preload("request")}
      onFocus={() => preload("request")}
    >
      {children ?? t("viewRequest")}
    </Button>
  );
}
