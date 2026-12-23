import { SearchIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { AppSidebar } from "@/components/(app)/app-sidebar";
import { NavUser } from "@/components/(app)/nav-user";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { currentRole } from "@/config/permissions";
import { SignOutMenuItem, type SessionUser } from "@/features/(app)/auth";
import {
  AcademicTerm,
  getSchoolProfile,
  HeaderItemSkeleton,
  NotificationsBell,
} from "@/features/(app)/dashboard";

export default async function DashboardLayout({
  children,
  user,
  granted,
  roleName,
}: {
  children: React.ReactNode;
  user: SessionUser;
  granted: readonly string[];
  /** Set for a custom role, whose name is not in the messages. */
  roleName: string | null;
}) {
  const [school, t] = await Promise.all([
    getSchoolProfile(),
    getTranslations("Dashboard"),
  ]);

  return (
    <SidebarProvider>
      <AppSidebar school={school} granted={granted} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
          <SidebarTrigger className="-ms-1" />
          <InputGroup className="max-w-64">
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label={t("header.search")}
              placeholder={t("header.search")}
            />
          </InputGroup>
          <div className="ms-auto flex items-center gap-2">
            <Suspense
              fallback={<HeaderItemSkeleton className="hidden w-32 sm:block" />}
            >
              <AcademicTerm />
            </Suspense>
            <Suspense fallback={<HeaderItemSkeleton className="w-8" />}>
              <NotificationsBell />
            </Suspense>
            <LanguageSwitcher className="min-h-8 min-w-8" />
            <NavUser
              user={user}
              roleLabel={roleName ?? t(`roles.${currentRole}`)}
              signOut={<SignOutMenuItem />}
            />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
