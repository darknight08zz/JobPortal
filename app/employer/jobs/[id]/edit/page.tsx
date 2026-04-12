"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { JobForm } from "@/components/JobForm";
import * as z from "zod";
import { jobListingSchema } from "@/lib/validations";
import { toast } from "sonner";
import { ArrowLeft, Edit3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    async function fetchJob() {
      try {
        const response = await fetch(`/api/jobs/${params.id}`);
        if (!response.ok) throw new Error("Job not found");
        const data = await response.json();
        
        // Format dates if needed
        if (data.deadline) {
          data.deadline = new Date(data.deadline).toISOString().split("T")[0];
        }
        
        setInitialData(data);
      } catch (error) {
        toast.error("Failed to load job details");
        router.push("/employer/jobs");
      } finally {
        setIsLoading(false);
      }
    }
    fetchJob();
  }, [params.id, router]);

  async function onSubmit(values: z.input<typeof jobListingSchema>) {
    setIsSaving(true);
    try {
      const response = await fetch(`/api/jobs/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to update job");
      }

      toast.success("Job listing updated successfully!");
      router.push("/employer/jobs");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="container py-10 px-4 md:px-6 mx-auto max-w-6xl flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Loading Details...</p>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-6xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Edit3 className="h-5 w-5" />
            <span className="text-sm font-black uppercase tracking-[0.2em]">Management</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 italic">Edit Listing</h1>
          <p className="text-gray-500 font-medium max-w-lg">
            Update your job information. Candidates will see the changes immediately.
          </p>
        </div>
        <Link href="/employer/jobs">
          <Button variant="outline" className="gap-2 rounded-xl h-12 px-6">
            <ArrowLeft className="h-4 w-4" />
            Cancel
          </Button>
        </Link>
      </div>

      <JobForm 
        initialData={initialData} 
        onSubmit={onSubmit} 
        isLoading={isSaving} 
        buttonText="Save Update" 
      />
    </div>
  );
}
