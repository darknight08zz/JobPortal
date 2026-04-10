"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Briefcase, 
  PlusCircle, 
  Settings, 
  LogOut,
  Bell,
  Search,
  ChevronRight
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { UserAvatar } from "@/components/UserAvatar";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string;
  };
}

export function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");
  const { isMobile } = useSidebar();

  const seekerMenuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/job-seeker/dashboard" },
    { title: "My Applications", icon: FileText, url: "/job-seeker/dashboard?tab=applications" },
    { title: "Profile", icon: User, url: "/job-seeker/profile" },
    { title: "Find Jobs", icon: Search, url: "/jobs" },
    { title: "Notifications", icon: Bell, url: "/job-seeker/dashboard?tab=notifications" },
  ];

  const employerMenuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/employer/dashboard" },
    { title: "My Jobs", icon: Briefcase, url: "/employer/dashboard?tab=jobs" },
    { title: "Applications", icon: FileText, url: "/employer/dashboard?tab=applications" },
    { title: "Post Job", icon: PlusCircle, url: "/jobs/new" },
    { title: "Profile", icon: User, url: "/employer/profile" },
  ];

  const menuItems = user.role === "EMPLOYER" ? employerMenuItems : seekerMenuItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2 px-2 transition-opacity hover:opacity-80">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="text-xl font-black tracking-tight group-data-[collapsible=icon]:hidden">
            JobPortal
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    render={
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    }
                    isActive={(() => {
                      const [itemPath, itemQuery] = item.url.split("?");
                      const itemTab = new URLSearchParams(itemQuery).get("tab");
                      if (itemTab) {
                        return pathname === itemPath && currentTab === itemTab;
                      }
                      return pathname === itemPath && !currentTab;
                    })()}
                    tooltip={item.title}
                  />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border">
         <div className="flex items-center gap-3 p-1 group-data-[collapsible=icon]:justify-center">
            <UserAvatar user={user} className="h-8 w-8" />
            <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
               <p className="text-sm font-bold truncate leading-none mb-1">{user.name}</p>
               <p className="text-[10px] text-muted-foreground truncate font-medium uppercase tracking-wider">{user.role.replace("_", " ")}</p>
            </div>
         </div>
         <SidebarSeparator className="my-2" />
         <SidebarMenu>
            <SidebarMenuItem>
               <SidebarMenuButton 
                  render={
                    <button onClick={() => signOut({ callbackUrl: "/" })}>
                      <LogOut className="text-destructive" />
                      <span className="text-destructive font-bold">Log out</span>
                    </button>
                  }
                  tooltip="Log out"
               />
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
