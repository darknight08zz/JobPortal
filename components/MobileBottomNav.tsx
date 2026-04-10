"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { 
  LayoutDashboard, 
  User, 
  FileText, 
  Briefcase, 
  PlusCircle, 
  Search,
  Bell
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileBottomNavProps {
  role: string;
}

export function MobileBottomNav({ role }: MobileBottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");

  const seekerMenuItems = [
    { title: "Home", icon: LayoutDashboard, url: "/job-seeker/dashboard" },
    { title: "Apps", icon: FileText, url: "/job-seeker/dashboard?tab=applications" },
    { title: "Find", icon: Search, url: "/jobs" },
    { title: "Alerts", icon: Bell, url: "/job-seeker/dashboard?tab=notifications" },
    { title: "Profile", icon: User, url: "/job-seeker/profile" },
  ];

  const employerMenuItems = [
    { title: "Home", icon: LayoutDashboard, url: "/employer/dashboard" },
    { title: "Jobs", icon: Briefcase, url: "/employer/dashboard?tab=jobs" },
    { title: "Post", icon: PlusCircle, url: "/jobs/new" },
    { title: "Apps", icon: FileText, url: "/employer/dashboard?tab=applications" },
    { title: "Profile", icon: User, url: "/employer/profile" },
  ];

  const menuItems = role === "EMPLOYER" ? employerMenuItems : seekerMenuItems;

  return (
    <div className="md:hidden fixed bottom-6 left-4 right-4 z-50">
      <nav className="bg-slate-950/90 backdrop-blur-lg border border-white/10 rounded-3xl p-2 shadow-2xl flex items-center justify-around">
        {menuItems.map((item) => {
          const [itemPath, itemQuery] = item.url.split("?");
          const itemTab = new URLSearchParams(itemQuery).get("tab");
          const isActive = itemTab 
            ? pathname === itemPath && currentTab === itemTab
            : pathname === itemPath && !currentTab;

          return (
            <Link 
              key={item.title} 
              href={item.url}
              className={cn(
                "flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all w-full",
                isActive ? "text-primary bg-primary/10" : "text-gray-500 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5 mb-1", isActive && "fill-primary/20")} />
              <span className="text-[10px] font-black uppercase tracking-tighter">{item.title}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
