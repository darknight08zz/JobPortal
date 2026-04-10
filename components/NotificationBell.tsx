"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Bell, Check, ExternalLink, Info, Briefcase, FileText } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSession } from "next-auth/react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function NotificationBell() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const { data: notifications, mutate, error } = useSWR(
    session ? "/api/notifications?limit=5" : null,
    fetcher,
    { refreshInterval: 30000 } // Poll every 30 seconds
  );

  const unreadCount = notifications?.filter((n: any) => !n.isRead).length || 0;

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });
      if (!response.ok) throw new Error("Failed to mark as read");
      mutate();
    } catch (error) {
      console.error(error);
      toast.error("Error updating notification");
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
      });
      if (!response.ok) throw new Error("Failed to mark all as read");
      mutate();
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
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger 
      render={
        <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full hover:bg-gray-100 transition-colors">
          <Bell className="h-5 w-5 text-gray-600" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white ring-2 ring-white animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      } />
      <DropdownMenuContent className="w-80 p-0 rounded-2xl shadow-2xl border-gray-100 mt-2 overflow-hidden" align="end">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-black text-xs uppercase tracking-widest text-gray-500">Notifications</DropdownMenuLabel>
            </DropdownMenuGroup>
           {unreadCount > 0 && (
             <Button 
               variant="ghost" 
               size="sm" 
               onClick={markAllAsRead}
               className="h-7 px-2 font-black text-[10px] uppercase tracking-widest text-primary hover:bg-primary/5 rounded-lg"
             >
               Clear All
             </Button>
           )}
        </div>
        
        <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-50">
          {!notifications || notifications.length === 0 ? (
            <div className="p-12 text-center text-gray-300 font-bold uppercase tracking-widest text-[10px]">
               No notifications yet
            </div>
          ) : (
            notifications.map((n: any) => (
              <DropdownMenuItem 
                key={n.id} 
                className={cn(
                  "p-4 cursor-pointer focus:bg-gray-50/50 transition-colors flex items-start gap-4",
                  !n.isRead && "bg-primary/[0.01]"
                )}
                onClick={() => {
                   if (!n.isRead) markAsRead(n.id);
                   const dashboardPath = (session.user as any).role === "EMPLOYER" ? "/employer/dashboard?tab=applications" : "/job-seeker/dashboard?tab=notifications";
                   router.push(dashboardPath);
                   setIsOpen(false);
                }}
              >
                <div className={cn(
                   "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                   n.isRead ? "bg-gray-50" : "bg-white border border-primary/10"
                )}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn("text-xs font-black leading-tight truncate max-w-[140px]", n.isRead ? "text-gray-500" : "text-gray-900")}>
                      {n.title}
                    </p>
                    <span className="text-[8px] font-black uppercase tracking-widest text-gray-400">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-gray-500 leading-snug line-clamp-2">
                    {n.message}
                  </p>
                </div>
                {!n.isRead && (
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                )}
              </DropdownMenuItem>
            ))
          )}
        </div>

        <DropdownMenuSeparator className="bg-gray-100 m-0" />
        <Link 
          href={(session.user as any).role === "EMPLOYER" ? "/employer/dashboard?tab=applications" : "/job-seeker/dashboard?tab=notifications"}
          className="block p-3 text-center text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-primary hover:bg-gray-50 transition-all font-sans"
          onClick={() => setIsOpen(false)}
        >
          View All Notifications
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
