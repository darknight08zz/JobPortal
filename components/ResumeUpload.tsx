"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { FileUp, FileText, Download, X, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface ResumeUploadProps {
  currentFile?: string | null;
  resumeUrl?: string | null;
  onUploadSuccess: (url: string, fileName: string) => void;
  className?: string;
}

export function ResumeUpload({ currentFile, resumeUrl, onUploadSuccess, className }: ResumeUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local validation
    if (!["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
      toast.error("Only PDF or DOC files are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    setIsUploading(true);
    setProgress(10); // Start progress

    const formData = new FormData();
    formData.append("file", file);

    try {
      // Manual fake progress for server-side upload proxy
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(timer);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const response = await fetch("/api/upload/resume", {
        method: "POST",
        body: formData,
      });

      clearInterval(timer);
      setProgress(100);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      toast.success("Resume uploaded successfully!");
      onUploadSuccess(data.url, data.fileName);
    } catch (error: any) {
      toast.error(error.message);
      setProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!currentFile && !isUploading ? (
        <div className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-8 text-center hover:border-primary/50 transition-colors bg-muted/5">
          <FileUp className="h-10 w-10 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-sm font-semibold mb-1">Upload your resume</h3>
          <p className="text-xs text-muted-foreground mb-4">PDF or Word (max 5MB)</p>
          <label className="cursor-pointer block">
            <div className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none")}>
              Select File
            </div>
            <input 
              type="file" 
              className="hidden" 
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
          </label>
        </div>
      ) : isUploading ? (
        <div className="border border-primary/20 bg-primary/5 rounded-xl p-6 space-y-4">
          <div className="flex justify-between items-center bg-transparent">
            <div className="flex items-center gap-2 bg-transparent">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="text-sm font-semibold">Uploading...</span>
            </div>
            <span className="text-xs font-bold text-primary">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 bg-green-50/50 border border-green-100 rounded-xl">
          <div className="flex items-center gap-3 bg-transparent">
            <div className="bg-green-100 p-2 rounded-lg">
              <FileText className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-green-900 truncate max-w-[200px] md:max-w-xs">{currentFile}</p>
              <p className="text-xs text-green-700 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Resume is live
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-transparent">
            {resumeUrl && (
              <a 
                href={resumeUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-green-700 hover:text-green-800 hover:bg-green-100")}
              >
                <Download className="h-4 w-4" />
              </a>
            )}
            <label className="cursor-pointer">
              <div className="h-9 w-9 flex items-center justify-center bg-white border border-green-200 rounded-md hover:bg-green-50 transition-colors shadow-sm">
                 <FileUp className="h-4 w-4 text-green-700" />
              </div>
              <input 
                type="file" 
                className="hidden" 
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
