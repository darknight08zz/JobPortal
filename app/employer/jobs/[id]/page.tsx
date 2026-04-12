"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  IndianRupee, 
  Calendar, 
  Users, 
  Briefcase,
  ExternalLink,
  ChevronRight,
  Loader2,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Download,
  Mail,
  FileText,
  BadgeInfo,
  Eye,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { formatDate, formatRelativeTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [isViewingResume, setIsViewingResume] = useState<string | null>(null);

  
  // Rejection Dialog State
  const [showRejectionDialog, setShowRejectionDialog] = useState(false);
  const [rejectionAppId, setRejectionAppId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchJob = async () => {
    try {
      const resp = await fetch(`/api/jobs/${params.id}`);
      if (!resp.ok) throw new Error("Job not found");
      const data = await resp.json();
      setJob(data);
    } catch (error) {
      toast.error("Failed to load job details");
      router.push("/employer/jobs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJob();
  }, [params.id]);

  const updateApplicationStatus = async (appId: string, status: string, reason?: string) => {
    setUpdatingAppId(appId);
    try {
      const resp = await fetch(`/api/jobs/${params.id}/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason: reason }),
      });

      if (!resp.ok) throw new Error("Failed to update status");
      
      toast.success(`Applicant moved to ${status.toLowerCase()}`);
      fetchJob();
      setShowRejectionDialog(false);
      setRejectionReason("");
    } catch (error) {
      toast.error("Status update failed");
    } finally {
      setUpdatingAppId(null);
    }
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


  if (isLoading) {
    return (
      <div className="container py-10 px-4 md:px-6 mx-auto max-w-7xl flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Fetching Pipeline Data...</p>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-7xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="space-y-1">
          <Link href="/employer/jobs" className="flex items-center gap-2 text-primary hover:underline group mb-4">
             <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
             <span className="text-sm font-bold uppercase tracking-widest">Back to Listings</span>
          </Link>
          <div className="flex items-center gap-3">
             <h1 className="text-4xl font-black tracking-tight text-gray-900">{job.title}</h1>
             <Badge className={cn("rounded-md", job.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
               {job.isActive ? "Active" : "Closed"}
             </Badge>
          </div>
          <div className="flex items-center gap-4 text-gray-500 font-medium mt-2">
             <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location}</div>
             <div className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {job.jobType.replace("_", " ")}</div>
             <div className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Posted {formatDate(job.postedAt)}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/employer/jobs/${job.id}/edit`}>
            <Button variant="outline" className="rounded-xl h-11 h-12">Edit Listing</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
        <div className="xl:col-span-2 space-y-10">
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
             <CardHeader className="bg-muted/30 pb-6 border-b border-gray-100">
               <div className="flex items-center justify-between">
                 <div>
                   <CardTitle className="text-xl font-black">Application Pipeline</CardTitle>
                   <CardDescription>Review and manage candidates for this role.</CardDescription>
                 </div>
                 <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-100">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-sm font-black italic">{job.applications.length} Applicants</span>
                 </div>
               </div>
             </CardHeader>
             <CardContent className="p-0">
               <div className="divide-y divide-gray-50">
                 {job.applications.length === 0 ? (
                   <div className="py-20 text-center space-y-4">
                      <div className="h-16 w-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto text-muted-foreground/30">
                        <Users className="h-8 w-8" />
                      </div>
                      <p className="text-gray-500 font-medium italic">No applications received yet.</p>
                   </div>
                 ) : (
                   job.applications.map((app: any) => (
                     <div key={app.id} className="p-6 hover:bg-muted/5 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                           <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
                             <AvatarImage src={app.jobSeeker.user.image} />
                             <AvatarFallback className="bg-primary/5 text-primary font-bold">
                               {app.jobSeeker.user.name?.[0]}
                             </AvatarFallback>
                           </Avatar>
                           <div className="space-y-1">
                              <h4 className="font-bold text-gray-900">{app.jobSeeker.user.name}</h4>
                              <div className="flex flex-wrap gap-2 items-center">
                                <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                                  <Mail className="h-3 w-3" /> {app.jobSeeker.user.email}
                                </span>
                                <span className="text-xs text-gray-400 font-medium flex items-center gap-1 px-2 border-l border-gray-200">
                                  <Calendar className="h-3 w-3" /> {formatRelativeTime(app.appliedAt)}
                                </span>
                              </div>
                              <div className="mt-2">
                                <Badge className={cn(
                                  "rounded-md text-[10px] font-black uppercase tracking-widest border-none shadow-sm",
                                  app.status === "APPLIED" && "bg-blue-100 text-blue-700",
                                  app.status === "REVIEWED" && "bg-purple-100 text-purple-700",
                                  app.status === "SHORTLISTED" && "bg-primary/20 text-primary",
                                  app.status === "REJECTED" && "bg-destructive/10 text-destructive",
                                  app.status === "ACCEPTED" && "bg-green-100 text-green-700"
                                )}>
                                  {app.status}
                                </Badge>
                              </div>
                           </div>
                        </div>

                        <div className="flex items-center gap-2 self-end md:self-center">
                          {app.resumeFileName && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-10 gap-2 rounded-xl group border-gray-200"
                              onClick={() => handleViewResume(app.id)}
                              disabled={isViewingResume === app.id}
                            >
                              {isViewingResume === app.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Download className="h-3.5 w-3.5 text-gray-400 group-hover:text-primary transition-colors" />
                              )}
                              Resume
                            </Button>
                          )}

                          
                          <DropdownMenu>
                            <DropdownMenuTrigger 
                              render={
                              <Button variant="outline" size="sm" className="h-10 rounded-xl px-2 border-gray-200" disabled={updatingAppId === app.id}>
                                {updatingAppId === app.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
                              </Button>
                            } />
                            <DropdownMenuContent align="end" className="w-56 rounded-xl p-2 border-primary/10">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-2 py-1.5 italic">Update Standing</DropdownMenuLabel>
                              </DropdownMenuGroup>
                              <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer font-medium" onClick={() => updateApplicationStatus(app.id, "REVIEWED")}>
                                <Eye className="h-4 w-4 text-purple-500" /> Mark as Reviewed
                              </DropdownMenuItem>
                              <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer font-medium" onClick={() => updateApplicationStatus(app.id, "SHORTLISTED")}>
                                <CheckCircle2 className="h-4 w-4 text-primary" /> Shortlist for Interview
                              </DropdownMenuItem>
                              <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer font-medium" onClick={() => updateApplicationStatus(app.id, "ACCEPTED")}>
                                <Sparkles className="h-4 w-4 text-green-500 fill-green-50" /> Accept Candidate
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="rounded-lg gap-2 cursor-pointer font-medium text-destructive focus:bg-destructive/10 focus:text-destructive" 
                                onClick={() => {
                                  setRejectionAppId(app.id);
                                  setShowRejectionDialog(true);
                                }}
                              >
                                <XCircle className="h-4 w-4" /> Reject Application
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                     </div>
                   ))
                 )}
               </div>
             </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden sticky top-8">
            <CardHeader className="bg-primary p-6 text-primary-foreground">
               <CardTitle className="flex items-center gap-2">
                 <Briefcase className="h-5 w-5" /> Job Summary
               </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
               <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400 font-medium">Salary Range</span>
                    <span className="font-bold text-gray-900">
                      {job.salaryMin ? `${job.currency} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}` : "Not Disclosed"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-gray-100 pt-4">
                    <span className="text-gray-400 font-medium">Deadline</span>
                     <span className="font-bold text-gray-900">
                      {job.deadline ? formatDate(job.deadline) : "Open Ended"}
                    </span>
                  </div>
               </div>

               <div className="space-y-3 pt-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2 mb-4">
                    <BadgeInfo className="h-3 w-3" /> Job Insights
                  </h4>
                  <div className="p-4 bg-muted/30 rounded-xl space-y-3">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-500">Total Views</span>
                      <span className="text-gray-900">0</span>
                    </div>
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-gray-500">Conversion Rate</span>
                      <span className="text-gray-900">0%</span>
                    </div>
                  </div>
               </div>

               <Link href={`/jobs/${job.id}`} target="_blank" className="block">
                  <Button variant="outline" className="w-full h-11 rounded-xl gap-2 shadow-sm">
                     <FileText className="h-4 w-4" /> View as Public
                     <ExternalLink className="h-3 w-3 opacity-30" />
                  </Button>
               </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Rejection Dialog */}
      <Dialog open={showRejectionDialog} onOpenChange={setShowRejectionDialog}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black italic tracking-tighter">Reject Application</DialogTitle>
            <DialogDescription className="font-medium text-gray-500">
              Provide a brief reason for the rejection (optional). This helps the candidate understand your decision.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <Label className="font-bold text-gray-700">Reason for Rejection</Label>
            <Textarea 
              placeholder="e.g. Lack of required experience in React..."
              className="rounded-xl min-h-[100px] border-gray-100 focus:ring-destructive/20"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>
          <DialogFooter className="gap-2">
             <Button variant="ghost" onClick={() => setShowRejectionDialog(false)} className="rounded-xl h-11">Cancel</Button>
             <Button 
               variant="destructive" 
               className="rounded-xl h-11 font-bold shadow-lg shadow-destructive/20"
               onClick={() => rejectionAppId && updateApplicationStatus(rejectionAppId, "REJECTED", rejectionReason)}
               disabled={updatingAppId !== null}
             >
               Confirm Rejection
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
