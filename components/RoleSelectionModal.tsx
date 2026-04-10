"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Briefcase, User, Loader2 } from "lucide-react";

interface RoleSelectionModalProps {
  isOpen: boolean;
  onSelect: (role: "EMPLOYER" | "JOB_SEEKER") => void;
  isLoading: boolean;
}

export function RoleSelectionModal({ isOpen, onSelect, isLoading }: RoleSelectionModalProps) {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md p-8" showCloseButton={false}>
        <DialogHeader className="text-center space-y-4">
          <DialogTitle className="text-2xl font-bold">Welcome to JobPortal!</DialogTitle>
          <DialogDescription className="text-base text-gray-500">
            One last step: Please select your primary goal on the platform. This cannot be changed later.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 py-6">
          <Button
            variant="outline"
            className="h-24 flex flex-col gap-2 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-lg font-bold"
            onClick={() => onSelect("JOB_SEEKER")}
            disabled={isLoading}
          >
            <User className="h-6 w-6 text-primary" />
            I'm looking for a Job
          </Button>

          <Button
            variant="outline"
            className="h-24 flex flex-col gap-2 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all text-lg font-bold"
            onClick={() => onSelect("EMPLOYER")}
            disabled={isLoading}
          >
            <Briefcase className="h-6 w-6 text-primary" />
            I want to Hire Talent
          </Button>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 text-sm text-primary font-medium animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin" />
            Setting up your workspace...
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
