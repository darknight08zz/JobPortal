"use client";

import { Button } from "@/components/ui/button";
import { Share2 } from "lucide-react";
import { toast } from "sonner";

interface ShareButtonProps {
  title: string;
}

export function ShareButton({ title }: ShareButtonProps) {
  const handleShare = async () => {
    const shareData = {
      title: `${title} | JobPortal`,
      text: `Check out this opening for ${title} on JobPortal!`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  return (
    <Button 
      variant="outline" 
      onClick={handleShare}
      className="w-full h-12 rounded-xl font-black uppercase tracking-widest gap-2 bg-white border-gray-100 text-gray-400 hover:text-primary hover:border-primary/20 transition-all shadow-sm"
    >
      <Share2 className="h-4 w-4" /> Share Job
    </Button>
  );
}
