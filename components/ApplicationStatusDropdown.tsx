"use client";

import { useState } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface ApplicationStatusDropdownProps {
  applicationId: string;
  currentStatus: string;
}

const statusColors: any = {
  APPLIED: "bg-blue-100 text-blue-700 border-blue-200",
  REVIEWED: "bg-purple-100 text-purple-700 border-purple-200",
  SHORTLISTED: "bg-amber-100 text-amber-700 border-amber-200",
  REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
  ACCEPTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function ApplicationStatusDropdown({ 
  applicationId, 
  currentStatus 
}: ApplicationStatusDropdownProps) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string | null) => {
    if (!newStatus) return;
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error("Failed to update status");

      setStatus(newStatus);
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error(error);
      toast.error("Error updating status");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {isUpdating && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
      <Select value={status} onValueChange={handleStatusChange} disabled={isUpdating}>
        <SelectTrigger className="w-[140px] h-8 rounded-lg font-black text-[10px] uppercase tracking-widest border-none shadow-none focus:ring-0">
          <SelectValue>
             <Badge variant="outline" className={statusColors[status]} aria-label={`Current status: ${status}`}>
                {status}
             </Badge>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="APPLIED">Applied</SelectItem>
          <SelectItem value="REVIEWED">Reviewed</SelectItem>
          <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
          <SelectItem value="ACCEPTED">Accepted</SelectItem>
          <SelectItem value="REJECTED">Rejected</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
