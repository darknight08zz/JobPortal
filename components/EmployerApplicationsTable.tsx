"use client";

import { useState } from "react";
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
  ChevronDown, 
  ChevronUp, 
  Download, 
  Mail, 
  User as UserIcon,
  FileText,
  Clock,
  CheckCircle2,
  ExternalLink,
  Loader2
} from "lucide-react";
import { ApplicationStatusDropdown } from "@/components/ApplicationStatusDropdown";
import { cn } from "@/lib/utils";
import React from "react";
import { toast } from "sonner";

interface Application {
  id: string;
  appliedAt: Date | string;
  status: string;
  coverLetter?: string | null;
  jobTitle: string;
  resumeFileName?: string | null;
  jobSeeker: {
    location?: string | null;
    user: {
      name: string | null;
      email: string | null;
    };
  };
}


interface EmployerApplicationsTableProps {
  applications: Application[];
}

export function EmployerApplicationsTable({ applications }: EmployerApplicationsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isViewingResume, setIsViewingResume] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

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


  return (
    <div className="relative w-full overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-thin scrollbar-thumb-gray-200">
      <Table className="min-w-full table-auto">
      <TableHeader className="bg-gray-50/50 border-b border-gray-100">
        <TableRow className="bg-gray-50/50 border-b border-gray-100">
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4 pl-4 md:pl-8">Candidate</TableHead>
          <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Applied For</TableHead>
          <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Applied Date</TableHead>
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Status</TableHead>
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4 text-right pr-4 md:pr-8">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!applications.length ? (
          <TableRow>
            <TableCell colSpan={5} className="py-20 text-center font-bold text-gray-300">No applications found</TableCell>
          </TableRow>
        ) : (
          applications.map((app) => (
            <React.Fragment key={app.id}>
              <TableRow 
                className={cn(
                  "group hover:bg-gray-50/20 transition-colors border-b border-gray-100/50 cursor-pointer",
                  expandedId === app.id && "bg-gray-50/40"
                )}
                onClick={() => toggleExpand(app.id)}
              >
                <TableCell className="py-6 pl-4 md:pl-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <UserIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-black text-gray-900 leading-none">{app.jobSeeker.user.name}</p>
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">{app.jobSeeker.location || "Location Unknown"}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <span className="font-bold text-gray-700 text-sm truncate max-w-[200px] inline-block">{app.jobTitle}</span>
                </TableCell>
                <TableCell className="hidden md:table-cell font-bold text-gray-500 text-sm">
                  {new Date(app.appliedAt).toLocaleDateString()}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <ApplicationStatusDropdown applicationId={app.id} currentStatus={app.status} />
                </TableCell>
                 <TableCell className="text-right pr-4 md:pr-8">
                  <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    {app.resumeFileName && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-xl h-8 gap-2 font-black text-[10px] uppercase tracking-widest text-primary hover:bg-primary/5"
                        onClick={() => handleViewResume(app.id)}
                        disabled={isViewingResume === app.id}
                      >
                        {isViewingResume === app.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Download className="h-3 w-3" />
                        )}
                        Resume
                      </Button>
                    )}

                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="rounded-xl h-8 w-8 p-0"
                      onClick={(e) => { e.stopPropagation(); toggleExpand(app.id); }}
                    >
                      {expandedId === app.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
              {expandedId === app.id && (
                <TableRow className="bg-gray-50/20 no-hover">
                  <TableCell colSpan={5} className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 animate-in fade-in slide-in-from-top-2">
                       <div className="space-y-4">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 border-l-2 border-primary pl-2">Cover Letter</label>
                          <div className="bg-white p-6 rounded-2xl border border-gray-100/50 shadow-sm text-sm font-medium leading-relaxed text-gray-700">
                             {app.coverLetter ? (
                               <p className="whitespace-pre-wrap">{app.coverLetter}</p>
                             ) : (
                               <p className="italic text-gray-400">No cover letter was submitted with this application.</p>
                             )}
                          </div>
                       </div>
                       <div className="space-y-6">
                          <div className="space-y-4">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-l-2 border-primary pl-2">Quick Actions</label>
                             <div className="flex flex-wrap gap-2">
                                <Button variant="outline" className="rounded-xl font-bold gap-2 bg-white">
                                   <Mail className="h-4 w-4" /> Message Candidate
                                </Button>
                                <Button variant="outline" className="rounded-xl font-bold gap-2 bg-white">
                                   <Clock className="h-4 w-4" /> Schedule Interview
                                </Button>
                             </div>
                          </div>
                          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-3">
                             <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Candidate Email</span>
                                <span className="text-sm font-bold text-primary">{app.jobSeeker.user.email}</span>
                             </div>
                          </div>
                       </div>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))
        )}
      </TableBody>
      </Table>
    </div>
  );
}
