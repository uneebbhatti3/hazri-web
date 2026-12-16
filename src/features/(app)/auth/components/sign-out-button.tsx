"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useSignOut } from "../hooks/use-auth";

export function SignOutButton() {
  const t = useTranslations("Auth");
  const signOut = useSignOut();
  return (
    <Button
      variant="ghost"
      disabled={signOut.isPending}
      onClick={() => signOut.mutate()}
    >
      {t("signOut")}
    </Button>
  );
}
