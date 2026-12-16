"use client";

import { Settings2Icon, UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
// Type-only: a value import would pull the server-only auth code into the browser.
import type { SessionUser } from "@/features/(app)/auth";
import { Link } from "@/i18n/navigation";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function UserSummary({
  user,
  roleLabel,
}: {
  user: SessionUser;
  roleLabel: string;
}) {
  return (
    <>
      <Avatar>
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback>{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 text-start text-sm leading-tight">
        <span className="flex items-center gap-1.5">
          <span className="truncate font-medium">{user.name}</span>
          <Badge variant="secondary">{roleLabel}</Badge>
        </span>
        <span className="truncate text-xs">{user.email}</span>
      </div>
    </>
  );
}

/** Avatar menu for the top bar. `signOut` is the auth feature's SignOutMenuItem. */
export function NavUser({
  user,
  roleLabel,
  signOut,
}: {
  user: SessionUser;
  roleLabel: string;
  signOut: React.ReactNode;
}) {
  const t = useTranslations("Dashboard");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("header.userMenu")}
            className="rounded-full"
          />
        }
      >
        <Avatar>
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-fit" align="end" sideOffset={4}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0 font-normal">
            <div className="flex items-center gap-2 px-1 py-1.5">
              <UserSummary user={user} roleLabel={roleLabel} />
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/dashboard/account" />}>
            <UserIcon />
            {t("account")}
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
            <Settings2Icon />
            {t("settings")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {signOut}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
