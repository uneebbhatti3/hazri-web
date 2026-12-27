"use client";

import * as React from "react";

import { useDirection } from "@base-ui/react/direction-provider";
import { NavMain } from "@/components/(app)/nav-main";
import { SchoolMark } from "@/components/(app)/school-lockup";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Link } from "@/i18n/navigation";
import type { SchoolBranding } from "@/lib/mock/school-profile-shared";

export function AppSidebar({
  school,
  granted,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  school: Pick<SchoolBranding, "logo" | "shortName" | "name" | "city">;
  granted: readonly string[];
}) {
  const side = useDirection() === "rtl" ? "right" : "left";
  return (
    <Sidebar collapsible="icon" side={side} {...props} className="bg-[#fafafa]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <SchoolMark
                school={school}
                className="size-8 shrink-0 rounded-lg"
              />
              <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-medium">{school.shortName}</span>
                <span className="truncate text-xs">{school.city}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain granted={granted} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
