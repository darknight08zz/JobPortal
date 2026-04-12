"use client";

import React, { useState } from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar, type DashboardNavItem } from "@/components/DashboardSidebar";
import { 
  Menu, 
  Bell, 
  BriefcaseBusiness,
  ChevronRight,
  Home
} from "lucide-react";
import { NotificationBell } from "@/components/NotificationBell";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { usePathname } from "next/navigation";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface DashboardShellProps {
  children: React.ReactNode;
  navItems: DashboardNavItem[];
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: string;
  };
}

export function DashboardShell({ children, navItems, user }: DashboardShellProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Simple breadcrumb logic
  const paths = pathname.split("/").filter(Boolean);
  const pageTitle = paths[paths.length - 1]
    ?.split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") || "Dashboard";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-white font-sans w-full">
        {/* Desktop Sidebar (Rendered via Shadcn Sidebar integrated in DashboardSidebar) */}
        <div className="hidden md:block">
          <DashboardSidebar navItems={navItems} user={user} />
        </div>

        <SidebarInset className="flex flex-col flex-1 w-full bg-slate-50/30">
          {/* Header Bar */}
          <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-gray-100 bg-white/80 px-4 md:px-8 backdrop-blur-md">
            <div className="flex items-center gap-4">
              {/* Desktop Sidebar Trigger */}
              <div className="hidden md:block">
                <SidebarTrigger className="h-9 w-9 rounded-xl hover:bg-gray-100 border-none" />
              </div>

              {/* Mobile Hamburger (Sheet Trigger) */}
              <div className="md:hidden">
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger render={
                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-gray-500">
                      <Menu className="h-6 w-6" />
                    </Button>
                  } />
                  <SheetContent side="left" className="p-0 w-[280px] border-r-0">
                    <div className="flex flex-col h-full bg-white">
                       <SheetHeader className="p-6 border-b border-gray-50">
                          <SheetTitle className="flex items-center gap-2">
                             <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white">
                                <BriefcaseBusiness className="h-5 w-5" />
                             </div>
                             <span className="text-xl font-black">JobPortal</span>
                          </SheetTitle>
                       </SheetHeader>
                       <div className="flex-1 px-4 py-8">
                          <nav className="space-y-2">
                             {navItems.map((item) => (
                               <Link 
                                 key={item.title} 
                                 href={item.url}
                                 onClick={() => setIsMobileMenuOpen(false)}
                                 className={cn(
                                   "flex items-center gap-4 px-4 h-12 rounded-2xl font-bold transition-all",
                                   pathname === item.url.split("?")[0] ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-50"
                                 )}
                               >
                                 <item.icon className="h-5 w-5" />
                                 {item.title}
                               </Link>
                             ))}
                          </nav>
                       </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {/* Breadcrumbs / Title */}
              <div className="flex items-center gap-2">
                 <div className="hidden md:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
                    <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                    <ChevronRight className="h-3 w-3" />
                    <span className="text-gray-900 border-b-2 border-primary/30 pb-0.5">{pageTitle}</span>
                 </div>
                 <h1 className="md:hidden text-lg font-black text-gray-900 tracking-tight">{pageTitle}</h1>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3 md:gap-6">
              <NotificationBell />
              <div className="hidden md:block">
                <Avatar className="h-9 w-9 rounded-xl border-2 border-white shadow-sm">
                  <AvatarImage src={user.image || ""} />
                  <AvatarFallback className="bg-primary/5 text-primary font-black uppercase">
                    {user.name?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 md:p-12 pb-32 md:pb-12 max-w-[1600px] w-full mx-auto">
             {children}
          </main>

          {/* Mobile Bottom Navigation */}
          <MobileBottomNav navItems={navItems.slice(0, 5)} />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
