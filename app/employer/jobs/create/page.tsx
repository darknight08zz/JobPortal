"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JobForm } from "@/components/JobForm";
import * as z from "zod";
import { jobListingSchema } from "@/lib/validations";
import { toast } from "sonner";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function CreateJobPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(values: z.infer<typeof jobListingSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to create job");
      }

      toast.success("Job listing published successfully!");
      router.push("/employer/jobs");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-6xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5 fill-primary/20" />
            <span className="text-sm font-black uppercase tracking-[0.2em]">New Opportunity</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 italic">Post a New Job</h1>
          <p className="text-gray-500 font-medium max-w-lg">
            Create an engaging listing to attract top talent. Be specific about requirements and benefits.
          </p>
        </div>
        <Link href="/employer/jobs">
          <Button variant="outline" className="gap-2 rounded-xl h-12 px-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Hub
          </Button>
        </Link>
      </div>

      <JobForm onSubmit={onSubmit} isLoading={isLoading} />
    </div>
  );
}
