"use client";

import * as React from "react";

import { useDirection } from "@base-ui/react/direction-provider";
import { SchoolIcon } from "lucide-react";

import { NavMain } from "@/components/(app)/nav-main";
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

export function AppSidebar({
  school,
  granted,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  school: { name: string; city: string };
  granted: readonly string[];
}) {
  const side = useDirection() === "rtl" ? "right" : "left";
  return (
    <Sidebar collapsible="icon" side={side} {...props} className="bg-[#fafafa]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/dashboard" />}>
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <SchoolIcon aria-hidden="true" className="size-4" />
              </div>
              <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-medium">{school.name}</span>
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
