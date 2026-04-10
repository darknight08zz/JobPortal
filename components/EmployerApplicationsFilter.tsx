"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmployerApplicationsFilterProps {
  jobListings: { id: string; title: string }[];
}

export function EmployerApplicationsFilter({ jobListings }: EmployerApplicationsFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilterChange = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset page on filter change
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("?tab=applications");
  };

  return (
    <div className="flex flex-wrap gap-4 w-full md:w-auto items-center">
       {/* Job Filter */}
       <div className="w-full md:w-64">
          <Select 
            value={searchParams.get("jobId") || "all"} 
            onValueChange={(val) => handleFilterChange("jobId", val)}
          >
            <SelectTrigger className="h-11 bg-gray-50 border-none rounded-xl font-bold font-sans">
              <SelectValue placeholder="All Jobs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {jobListings.map((job) => (
                <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
       </div>

       {/* Status Filter */}
       <div className="w-full md:w-48">
          <Select 
            value={searchParams.get("status") || "all"} 
            onValueChange={(val) => handleFilterChange("status", val)}
          >
            <SelectTrigger className="h-11 bg-gray-50 border-none rounded-xl font-bold font-sans">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="APPLIED">Applied</SelectItem>
              <SelectItem value="REVIEWED">Reviewed</SelectItem>
              <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
              <SelectItem value="ACCEPTED">Accepted</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
       </div>

       {/* Clear Filters */}
       {(searchParams.has("jobId") || searchParams.has("status")) && (
         <Button 
          variant="ghost" 
          onClick={clearFilters}
          className="h-11 rounded-xl font-bold gap-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
         >
           <X className="h-4 w-4" />
           Clear
         </Button>
       )}
    </div>
  );
}
