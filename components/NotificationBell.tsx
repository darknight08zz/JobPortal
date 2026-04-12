"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, Briefcase, FileText, Info, Check, BellOff } from "lucide-react";
import { formatRelativeTime } from "@/lib/date";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { SWR_KEYS } from "@/lib/swrKeys";
import { EmptyState } from "@/components/EmptyState";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function NotificationBell() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const { data, mutate } = useSWR(
    session ? SWR_KEYS.notifications("limit=5") : null,
    fetcher,
    { refreshInterval: 30000 }
  );

  const notifications = data?.data || [];
  const unreadCount = data?.pagination?.totalUnread || 0; // Updated to match likely API improvement or existing logic

  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
      });
      if (!response.ok) throw new Error("Failed to mark all as read");
      mutate();
      // Also mutate the dashboard notifications key if it exists in cache
      import("swr").then(({ mutate: globalMutate }) => {
        globalMutate(SWR_KEYS.notifications());
      });
      toast.success("All notifications marked as read");
    } catch (error) {
      console.error(error);
      toast.error("Error updating notifications");
    }
  };

  if (!session) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case "NEW_APPLICATION":
        return <Briefcase className="h-4 w-4 text-blue-500" />;
      case "APPLICATION_STATUS_UPDATE":
        return <FileText className="h-4 w-4 text-emerald-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-400" />;
    }
  };

  const dashboardPath = (session.user as any).role === "EMPLOYER" 
    ? "/employer/dashboard?tab=applications" 
    : "/job-seeker/dashboard?tab=notifications";

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={
        <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-xl hover:bg-gray-100 transition-colors" aria-label="Notifications">
          <Bell className="h-5 w-5 text-gray-500" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white ring-2 ring-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      } />
      <PopoverContent className="w-80 p-0 rounded-2xl shadow-2xl border-gray-100 mt-2 overflow-hidden" align="end">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
          <h4 className="font-black text-[10px] uppercase tracking-widest text-gray-500">Notifications</h4>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={markAllAsRead}
              className="h-7 px-2 font-black text-[10px] uppercase tracking-widest text-primary hover:bg-primary/5 rounded-lg"
            >
              Mark all read
            </Button>
          )}
        </div>
        
        <div className="max-h-[350px] overflow-y-auto divide-y divide-gray-50">
          {notifications.length === 0 ? (
            <EmptyState 
              icon={BellOff}
              title="All caught up"
              description="You don't have any new notifications at the moment."
              className="border-none py-12 rounded-none bg-transparent"
            />
          ) : (
            notifications.map((n: any) => (
              <div 
                key={n.id} 
                className={cn(
                  "p-4 cursor-pointer hover:bg-gray-50/50 transition-colors flex items-start gap-4",
                  !n.isRead && "bg-primary/[0.02]"
                )}
                onClick={() => {
                   router.push(dashboardPath);
                   setIsOpen(false);
                }}
              >
                <div className={cn(
                   "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
                   n.isRead ? "bg-gray-50 border-gray-100" : "bg-white border-primary/10 shadow-sm"
                )}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <p className={cn("text-xs font-black truncate", n.isRead ? "text-gray-500" : "text-gray-900")}>
                      {n.title}
                    </p>
                    <span className="text-[8px] font-bold text-gray-400 whitespace-nowrap">
                      {formatRelativeTime(new Date(n.createdAt))}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-gray-500 leading-snug line-clamp-2">
                    {n.message}
                  </p>
                </div>
                {!n.isRead && (
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                )}
              </div>
            ))
          )}
        </div>

        <div className="p-2 bg-gray-50/30 border-t border-gray-100">
          <Link 
            href={dashboardPath}
            className="flex items-center justify-center h-10 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-primary hover:bg-primary/5 transition-all"
            onClick={() => setIsOpen(false)}
          >
            View All Notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
