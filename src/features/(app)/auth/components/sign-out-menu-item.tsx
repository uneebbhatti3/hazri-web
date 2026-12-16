"use client";

import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { useSignOut } from "../hooks/use-auth";

/** Sign out, as an item in a dropdown menu. */
export function SignOutMenuItem() {
  const t = useTranslations("Auth");
  const signOut = useSignOut();
  return (
    <DropdownMenuItem
      disabled={signOut.isPending}
      onClick={() => signOut.mutate()}
    >
      <LogOutIcon />
      {t("signOut")}
    </DropdownMenuItem>
  );
}
