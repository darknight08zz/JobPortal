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
import { ChevronDown, ChevronUp, ExternalLink, Send } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/EmptyState";


interface Application {
  id: string;
  appliedAt: Date;
  status: string;
  rejectionReason?: string | null;
  jobListing: {
    id: string;
    title: string;
    employer: {
      companyName: string;
    };
  };
}

interface SeekerApplicationsTableProps {
  applications: Application[];
}

const statusColors: any = {
  APPLIED: "bg-blue-100 text-blue-700 border-blue-200",
  REVIEWED: "bg-purple-100 text-purple-700 border-purple-200",
  SHORTLISTED: "bg-amber-100 text-amber-700 border-amber-200",
  REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
  ACCEPTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function SeekerApplicationsTable({ applications }: SeekerApplicationsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <Table>
      <TableHeader className="bg-gray-50/50 border-b border-gray-100">
        <TableRow className="hover:bg-transparent">
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4 pl-4 md:pl-8">Job Title</TableHead>
          <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Company</TableHead>
          <TableHead className="hidden md:table-cell font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Applied Date</TableHead>
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4">Status</TableHead>
          <TableHead className="font-black text-gray-600 uppercase tracking-widest text-[10px] py-4 text-right pr-4 md:pr-8">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {!applications.length ? (
          <TableRow>
            <TableCell colSpan={5} className="p-0 border-none">
              <EmptyState 
                icon={Send}
                title="You haven't applied yet"
                description="Your application history is empty. Find your next opportunity by browsing our curated job board."
                action={{
                  label: "Browse Open Positions",
                  href: "/jobs"
                }}
                className="border-none py-32 bg-transparent"
              />
            </TableCell>
          </TableRow>
        ) : (
          applications.map((app) => (
            <React.Fragment key={app.id}>
              <TableRow className="group hover:bg-gray-50/50 transition-colors border-b border-gray-100/50 last:border-0 cursor-pointer" onClick={() => toggleExpand(app.id)}>
                <TableCell className="py-6 pl-4 md:pl-8">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-gray-900 group-hover:text-primary transition-colors">
                      {app.jobListing.title}
                    </span>
                    <Link href={`/jobs/${app.jobListing.id}`} onClick={(e) => e.stopPropagation()}>
                      <ExternalLink className="h-3 w-3 text-gray-500 hover:text-primary transition-colors" />
                    </Link>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell font-bold text-gray-500">{app.jobListing.employer.companyName}</TableCell>
                <TableCell className="hidden md:table-cell font-bold text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={cn("font-black text-[10px] uppercase tracking-widest px-3 py-1", statusColors[app.status])}
                    aria-label={`Application status: ${app.status.toLowerCase()}`}
                  >
                    {app.status}
                  </Badge>
                </TableCell>

                <TableCell className="text-right pr-4 md:pr-8">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="rounded-xl font-black text-xs text-gray-400"
                    aria-label={expandedId === app.id ? "Collapse details" : "Expand details"}
                  >
                    {expandedId === app.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                </TableCell>

              </TableRow>
              {expandedId === app.id && (
                <TableRow className="bg-gray-50/30">
                  <TableCell colSpan={5} className="p-8">
                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                       <div className="flex items-start gap-4">
                          <div className="w-1 bg-primary h-full self-stretch rounded-full" />
                          <div className="space-y-1">
                             <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Status Update Details</p>
                             <p className="font-medium text-gray-700 leading-relaxed">
                                {app.status === "REJECTED" 
                                  ? (app.rejectionReason || "We appreciate your interest but won't be moving forward at this time.")
                                  : (app.status === "SHORTLISTED" ? "You've been shortlisted! The employer will contact you soon." : `Your application is currently: ${app.status.toLowerCase()}.`)}
                             </p>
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
  );
}

import * as React from "react";
