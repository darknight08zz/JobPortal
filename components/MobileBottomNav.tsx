"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import React from "react";

export interface DashboardNavItem {
  title: string;
  icon: React.ElementType;
  url: string;
}

interface MobileBottomNavProps {
  navItems: DashboardNavItem[];
}

export function MobileBottomNav({ navItems }: MobileBottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab");

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-[env(safe-area-inset-bottom,1.5rem)] pt-4 bg-white/80 backdrop-blur-xl border-t border-gray-100 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
      <nav className="flex items-center justify-around max-w-sm mx-auto">
        {navItems.map((item) => {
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
                "flex flex-col items-center justify-center transition-all px-3",
                isActive ? "text-primary" : "text-gray-400"
              )}
            >
              <div className="relative p-1">
                 <item.icon className={cn("h-6 w-6 transition-transform", isActive ? "scale-110" : "scale-100")} />
                 {/* Active Dot Indicator */}
                 <div 
                   className={cn(
                     "absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary transition-all duration-300",
                     isActive ? "opacity-100 scale-100" : "opacity-0 scale-50"
                   )} 
                 />
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
