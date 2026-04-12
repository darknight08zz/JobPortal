"use client";

import { useState } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

interface StatusManagerProps {
  applicationId: string;
  currentStatus: string;
  onSuccess?: () => void;
}

const statusColors: any = {
  APPLIED: "bg-blue-100 text-blue-700 border-blue-200",
  REVIEWED: "bg-purple-100 text-purple-700 border-purple-200",
  SHORTLISTED: "bg-amber-100 text-amber-700 border-amber-200",
  REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
  ACCEPTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function StatusManager({ 
  applicationId, 
  currentStatus,
  onSuccess
}: StatusManagerProps) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const updateStatus = async (newStatus: string, reason?: string) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/employer/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          status: newStatus,
          rejectionReason: reason 
        }),
      });

      if (!response.ok) throw new Error("Failed to update status");

      setStatus(newStatus);
      toast.success(`Application ${newStatus.toLowerCase()} successfully`);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error(error);
      toast.error("Error updating status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleValueChange = (newStatus: string | null) => {
    if (newStatus === "REJECTED") {
      setShowRejectDialog(true);
    } else if (newStatus) {
      updateStatus(newStatus);
    }
  };

  const handleConfirmRejection = () => {
    updateStatus("REJECTED", rejectionReason);
    setShowRejectDialog(false);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {isUpdating && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
        <Select value={status} onValueChange={handleValueChange} disabled={isUpdating}>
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

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-black text-2xl">Rejection Feedback</DialogTitle>
            <DialogDescription className="font-medium text-gray-500">
              Provide an optional reason for rejecting this application. This will be shared with the candidate.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="e.g., Looking for more experience in React, missing key certifications..."
              className="rounded-xl border-gray-200 font-medium"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => setShowRejectDialog(false)} className="rounded-xl font-bold">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleConfirmRejection} 
              className="rounded-xl font-black shadow-lg shadow-rose-900/10"
              disabled={isUpdating}
            >
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
