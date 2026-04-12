"use client";

import { useState, useMemo, Fragment } from "react";
import useSWR from "swr";
import { 
  LayoutList, 
  LayoutDashboard, 
  Search, 
  ArrowLeft, 
  ExternalLink,
  Loader2,
  AlertCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ApplicationKanban } from "@/components/ApplicationKanban";
import { ApplicantProfileExpansion } from "@/components/ApplicantProfileExpansion";
import { StatusManager } from "@/components/StatusManager";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/date";
import { toast } from "sonner";
import { SWR_KEYS } from "@/lib/swrKeys";
import { EmptyState } from "@/components/EmptyState";
import { Users } from "lucide-react";



const fetcher = (url: string) => fetch(url).then((res) => res.json());


interface JobApplicationsBoardProps {
  jobId: string;
}

export function JobApplicationsBoard({ jobId }: JobApplicationsBoardProps) {
  const { data, error, isLoading, mutate } = useSWR(SWR_KEYS.jobApplications(jobId), fetcher);

  const [view, setView] = useState<"list" | "kanban">("list");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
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


  const applications = useMemo(() => {
    if (!data?.applications) return [];
    return data.applications.filter((app: any) => 
      app.applicantName?.toLowerCase().includes(search.toLowerCase()) ||
      app.applicantEmail?.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const handleStatusChange = async (applicationId: string, newStatus: string, reason?: string) => {
    try {
      const response = await fetch(`/api/employer/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, rejectionReason: reason }),
      });

      if (!response.ok) throw new Error("Update failed");
      
      toast.success(`Candidate moved to ${newStatus.toLowerCase()}`);
      mutate();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  if (error) return (
    <div className="p-20 text-center flex flex-col items-center gap-4 bg-white rounded-3xl border border-gray-100 shadow-sm mt-8">
      <AlertCircle className="h-12 w-12 text-rose-500" />
      <h3 className="text-xl font-black text-gray-900">Failed to load data</h3>
      <p className="text-gray-500 font-medium max-w-xs">We couldn't retrieve the applications for this job listing.</p>
      <Button onClick={() => mutate()} variant="outline" className="rounded-xl font-bold">Try Again</Button>
    </div>
  );

  return (
    <div className="space-y-8 mt-12">
      {/* Search and Toggle Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search applicants..." 
            className="pl-12 h-12 bg-white rounded-2xl border-gray-100 shadow-sm focus-visible:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <Tabs value={view} onValueChange={(v: any) => setView(v)} className="bg-gray-100/50 p-1 rounded-2xl h-12">
            <TabsList className="bg-transparent border-none">
              <TabsTrigger value="list" className="rounded-xl font-black gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 h-10">
                <LayoutList className="h-4 w-4" /> List View
              </TabsTrigger>
              <TabsTrigger value="kanban" className="rounded-xl font-black gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm px-6 h-10">
                <LayoutDashboard className="h-4 w-4" /> Kanban Board
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true" aria-live="polite">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}
        </div>

      ) : applications.length === 0 ? (
        <EmptyState 
          icon={Users}
          title="No applications yet"
          description="You haven't received any applications for this job listing. Make sure your listing is active and shared with potential candidates."
          className="border-none py-32"
        />
      ) : view === "list" ? (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-gray-50/50 border-b border-gray-100">
              <TableRow>
                <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-6 pl-4 md:pl-10">Applicant</TableHead>
                <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-6">Applied Date</TableHead>
                <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-6 text-center">Resume</TableHead>
                <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-6">Status</TableHead>
                <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-6 text-right pr-4 md:pr-10">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app: any) => (
                <Fragment key={app.id}>
                  <TableRow 
                    className={cn(
                      "group hover:bg-gray-50/20 transition-all border-b border-gray-100/50 last:border-0 cursor-pointer overflow-hidden",
                      expandedId === app.id && "bg-gray-50/50"
                    )}
                    onClick={() => setExpandedId(expandedId === app.id ? null : app.id)}
                  >
                    <TableCell className="py-8 pl-4 md:pl-10">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-[1.25rem] bg-primary/10 flex items-center justify-center text-primary font-black text-sm border border-primary/5 group-hover:scale-110 transition-transform flex-shrink-0">
                          {app.applicantName?.charAt(0) || "A"}
                        </div>
                        <div className="min-w-0">
                          <p className="font-black text-gray-900 text-lg leading-tight mb-1 truncate">{app.applicantName || "Anonymous"}</p>
                          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest italic truncate">{app.applicantEmail}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell font-bold text-gray-500 text-sm whitespace-nowrap">
                      {formatDate(app.appliedAt)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-center">
                      {app.resumeFileName ? (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-10 w-10 rounded-xl border-gray-200 text-primary hover:bg-primary/5 hover:border-primary/20"
                          onClick={(e) => { e.stopPropagation(); handleViewResume(app.id); }}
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
                        <Badge variant="ghost" className="opacity-20">N/A</Badge>
                      )}
                    </TableCell>

                    <TableCell onClick={(e) => e.stopPropagation()}>
                       <StatusManager 
                          applicationId={app.id} 
                           currentStatus={app.status} 
                          onSuccess={() => mutate()}
                       />
                    </TableCell>
                    <TableCell className="text-right pr-4 md:pr-10">
                       <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-xl h-10 w-10 p-0 text-gray-400 group-hover:text-primary transition-colors"
                        aria-label={expandedId === app.id ? "Collapse applicant details" : "Expand applicant details"}
                       >
                          {expandedId === app.id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                       </Button>
                    </TableCell>

                  </TableRow>
                  {expandedId === app.id && (
                    <TableRow className="bg-gray-50/30 no-hover pointer-events-none">
                      <TableCell colSpan={5} className="p-12 pointer-events-auto">
                        <ApplicantProfileExpansion 
                          profile={app.seekerProfile} 
                          email={app.applicantEmail}
                          name={app.applicantName}
                        />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <ApplicationKanban 
          applications={applications} 
          onStatusChange={handleStatusChange}
          onSelectApplicant={(app) => setExpandedId(app.id)}
        />
      )}
    </div>
  );
}
