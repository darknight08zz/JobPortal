"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";

export function MarkAllAsReadButton() {
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const handleMarkAllRead = async () => {
    setIsUpdating(true);
    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "PATCH",
      });

      if (!response.ok) throw new Error("Failed to update notifications");

      toast.success("All notifications marked as read");
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Error updating notifications");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Button 
      variant="ghost" 
      onClick={handleMarkAllRead}
      disabled={isUpdating}
      className="text-primary font-black text-xs hover:bg-primary/5 rounded-lg h-8 gap-2"
    >
      <Check className="h-3 w-3" />
      Mark all as read
    </Button>
  );
}
