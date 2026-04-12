"use client";

import useSWR from "swr";
import { useState, useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Mail, 
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  Briefcase,
  User as UserIcon,
  Clock,
  Filter,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusManager } from "@/components/StatusManager";
import { cn } from "@/lib/utils";
import { formatRelativeTime, formatDate } from "@/lib/date";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pagination } from "@/components/Pagination";
import { SWR_KEYS } from "@/lib/swrKeys";
import { EmptyState } from "@/components/EmptyState";
import { Users } from "lucide-react";


const fetcher = (url: string) => fetch(url).then((res) => res.json());


interface EmployerPipelineProps {
  jobListings: { id: string; title: string }[];
}

export function EmployerPipeline({ jobListings }: EmployerPipelineProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const jobId = searchParams.get("jobId") || "all";
  const status = searchParams.get("status") || "all";
  const page = searchParams.get("page") || "1";

  const { data, error, isLoading, mutate } = useSWR(
    SWR_KEYS.employerApplications(`page=${page}&limit=10${jobId !== "all" ? `&jobId=${jobId}` : ""}${status !== "all" ? `&status=${status}` : ""}`),
    fetcher
  );


  const [expandedCoverLetters, setExpandedCoverLetters] = useState<Record<string, boolean>>({});
  const [isViewingResume, setIsViewingResume] = useState<string | null>(null);

  const handleViewResume = async (applicationId: string) => {
    setIsViewingResume(applicationId);
    try {
      const res = await fetch(`/api/resumes/${applicationId}`);
      if (!res.ok) throw new Error("Failed to fetch signed URL");
      const data = await res.json();
      window.open(data.url, "_blank");
    } catch (error) {
      console.error(error);
      toast.error("Could not load resume. Please try again.");
    } finally {
      setIsViewingResume(null);
    }
  };


  const toggleCoverLetter = (id: string) => {
    setExpandedCoverLetters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const updateFilters = (key: string, value: string | null) => {
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set("page", "1"); // Reset to page 1 on filter change
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  if (error) return (
    <div className="p-20 text-center text-rose-500 font-bold flex flex-col items-center gap-4">
      <AlertCircle className="h-10 w-10" />
      Failed to load applications.
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-100 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <span className="text-xs font-black uppercase tracking-widest text-gray-400">Filters</span>
        </div>
        
        <Select value={jobId} onValueChange={(val) => updateFilters("jobId", val)}>
          <SelectTrigger className="w-[200px] h-10 rounded-xl bg-white font-bold text-xs ring-offset-0 focus:ring-0">
            <SelectValue placeholder="All Jobs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Jobs</SelectItem>
            {jobListings.map(job => (
              <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={(val) => updateFilters("status", val)}>
          <SelectTrigger className="w-[180px] h-10 rounded-xl bg-white font-bold text-xs ring-offset-0 focus:ring-0">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="APPLIED">Applied</SelectItem>
            <SelectItem value="REVIEWED">Reviewed</SelectItem>
            <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
            <SelectItem value="ACCEPTED">Accepted</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto text-xs font-bold text-gray-400">
          {data?.pagination?.total || 0} applications found
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/50 border-b border-gray-100">
            <TableRow>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 pl-8">Applicant</TableHead>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4">Applied For</TableHead>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4">Applied Date</TableHead>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 max-w-[300px]">Cover Letter</TableHead>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 text-center">Resume</TableHead>
              <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 text-right pr-8">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [1, 2, 3].map(i => (
                <TableRow key={i} aria-busy="true" aria-live="polite">
                  <TableCell className="pl-8 py-6"><Skeleton className="h-10 w-40 rounded-lg" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-32 rounded-lg" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24 rounded-lg" /></TableCell>
                  <TableCell><Skeleton className="h-12 w-full rounded-lg" /></TableCell>
                  <TableCell className="text-center"><Skeleton className="h-10 w-10 mx-auto rounded-xl" /></TableCell>
                  <TableCell className="pr-8"><Skeleton className="h-10 w-32 ml-auto rounded-lg" /></TableCell>
                </TableRow>
              ))

            ) : data?.data?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="p-0 border-none">
                  <EmptyState 
                    icon={Users}
                    title="No applications yet"
                    description="You haven't received any applications for this listing yet. Share your job link to attract more candidates."
                    className="border-none py-32 bg-transparent"
                  />
                </TableCell>
              </TableRow>
            ) : (
              data.data.map((app: any) => (
                <TableRow key={app.id} className="group hover:bg-gray-50/20 transition-colors border-b last:border-0">
                  <TableCell className="py-6 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                        {app.applicantName?.charAt(0) || <UserIcon className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-black text-gray-900 leading-none">{app.applicantName || "Anonymous"}</p>
                        <p className="text-[10px] font-bold text-gray-400 truncate max-w-[150px] mt-1 italic">{app.applicantEmail ?? ""}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/jobs/${app.jobListingId}`} className="font-bold text-primary hover:underline text-sm truncate max-w-[180px] inline-block">
                      {app.jobTitle}
                    </Link>
                  </TableCell>
                   <TableCell className="font-bold text-gray-500 text-sm whitespace-nowrap">
                    {formatDate(app.appliedAt)}
                  </TableCell>
                  <TableCell className="max-w-[300px]">
                    <div className="text-sm font-medium text-gray-600 leading-relaxed">
                      {app.coverLetter ? (
                        <>
                          <span className={cn(!expandedCoverLetters[app.id] && "line-clamp-2")}>
                            {app.coverLetter}
                          </span>
                          {app.coverLetter.length > 80 && (
                            <button 
                              onClick={() => toggleCoverLetter(app.id)}
                              className="text-primary font-black text-[10px] uppercase tracking-widest mt-1 hover:underline block"
                            >
                              {expandedCoverLetters[app.id] ? "Show Less" : "Read More"}
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="italic text-gray-300">No cover letter</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {app.resumeFileName ? (
                       <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-10 w-10 rounded-xl text-primary hover:bg-primary/5 hover:text-primary"
                          onClick={() => handleViewResume(app.id)}
                          disabled={isViewingResume === app.id}
                          aria-label={`Download resume for ${app.applicantName || "Applicant"}`}
                       >
                          {isViewingResume === app.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                       </Button>

                    ) : (
                      <Button variant="ghost" size="sm" disabled className="h-10 w-10 rounded-xl opacity-20">
                         <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </TableCell>

                  <TableCell className="text-right pr-8">
                    <div className="flex flex-col items-end gap-2">
                       <StatusManager 
                          applicationId={app.id} 
                          currentStatus={app.status} 
                          onSuccess={() => mutate()}
                       />
                       {app.status === "REJECTED" && app.rejectionReason && (
                         <div className="flex items-start gap-1 justify-end max-w-[200px]">
                            <p className="text-[9px] font-medium text-rose-500 italic text-right leading-tight">
                              Rejection: {app.rejectionReason}
                            </p>
                         </div>
                       )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        
        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="p-8 border-t border-gray-100 flex justify-center">
             <Pagination page={parseInt(page)} totalPages={data.pagination.totalPages} />
          </div>
        )}
      </div>
    </div>
  );
}
