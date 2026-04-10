"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ProfileCompletionProps {
  percentage: number;
  className?: string;
}

export function ProfileCompletion({ percentage, className }: ProfileCompletionProps) {
  return (
    <div className={cn("space-y-2 w-full", className)}>
      <div className="flex justify-between items-center px-1">
        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Profile Completion
        </span>
        <span className={cn(
          "text-sm font-bold",
          percentage === 100 ? "text-green-600" : "text-primary"
        )}>
          {percentage}%
        </span>
      </div>
      <Progress value={percentage} className="h-2 bg-muted transition-all" />
      {percentage < 100 && (
        <p className="text-xs text-muted-foreground animate-pulse px-1">
          Complete your profile to increase visibility to employers.
        </p>
      )}
    </div>
  );
}
