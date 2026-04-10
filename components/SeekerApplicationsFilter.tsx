"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export function SeekerApplicationsFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleStatusChange = (status: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (status && status !== "all") {
      params.set("status", status);
    } else {
      params.delete("status");
    }
    params.delete("page");
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-4 w-full md:w-auto items-center">
       <Select 
         value={searchParams.get("status") || "all"} 
         onValueChange={handleStatusChange}
       >
         <SelectTrigger className="h-10 bg-gray-50 border-none rounded-xl font-bold font-sans w-48">
           <SelectValue placeholder="All Statuses" />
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
  );
}
