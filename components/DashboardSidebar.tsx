"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LogOut, BriefcaseBusiness } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export interface DashboardNavItem {
  title: string;
  icon: React.ElementType;
  url: string;
}

interface DashboardSidebarProps {
  navItems: DashboardNavItem[];
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string;
  };
}

export function DashboardSidebar({ navItems, user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");

  return (
    <Sidebar collapsible="icon" className="border-r border-gray-100 font-sans">
      <SidebarHeader className="h-14 flex items-center px-4 group-data-[collapsible=icon]:px-2">
        <Link href="/" className="flex items-center gap-2 group/logo">
          <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 shrink-0">
             <BriefcaseBusiness className="h-5 w-5" />
          </div>
          <span className="text-xl font-black tracking-tight text-gray-900 group-data-[collapsible=icon]:hidden transition-all">
            JobPortal
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 mt-4">
        <SidebarMenu className="gap-1">
          {navItems.map((item) => {
            const [itemPath, itemQuery] = item.url.split("?");
            const itemTab = new URLSearchParams(itemQuery).get("tab");
            const isActive = itemTab 
              ? pathname === itemPath && currentTab === itemTab
              : pathname === itemPath && !currentTab;

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  render={
                    <Link href={item.url} className="flex items-center gap-3 w-full">
                      <item.icon className={cn("h-5 w-5 shrink-0", isActive ? "text-white" : "text-gray-500")} />
                      <span className="font-bold text-sm group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </Link>
                  }
                  tooltip={item.title}
                  className={cn(
                    "h-12 rounded-xl transition-all duration-200",
                    isActive 
                      ? "bg-primary text-white hover:bg-primary shadow-xl shadow-primary/20" 
                      : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                  )}
                />
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:p-2 border-t border-gray-50">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center mb-4 min-w-0">
          <Avatar className="h-9 w-9 rounded-xl border-2 border-white shadow-sm shrink-0">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback className="bg-primary/5 text-primary font-black uppercase">
              {user.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
             <p className="text-sm font-black text-gray-900 truncate leading-none mb-1">{user.name}</p>
             <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest py-0 px-2 w-fit bg-emerald-50 text-emerald-600 border-emerald-100">
                {user.role.replace("_", " ")}
             </Badge>
          </div>
        </div>

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={() => signOut({ callbackUrl: "/" })}
              className="h-10 rounded-xl text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-colors font-bold gap-3"
              tooltip="Logout"
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span className="group-data-[collapsible=icon]:hidden">Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
