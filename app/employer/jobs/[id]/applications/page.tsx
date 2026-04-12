import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { 
  ChevronRight, 
  Home, 
  Briefcase, 
  MapPin, 
  Clock, 
  ArrowLeft,
  Users,
  ExternalLink,
  ChevronLeft
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JobApplicationsBoard } from "@/components/JobApplicationsBoard";

export default async function JobApplicationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== "EMPLOYER") {
    redirect("/login");
  }

  const { id } = await params;
  const userId = (session.user as any).id;

  const employer = await db.employerProfile.findUnique({
    where: { userId },
  });

  if (!employer) redirect("/employer/profile");

  const jobListing = await db.jobListing.findUnique({
    where: { id },
    include: {
      _count: {
        select: { applications: true }
      }
    }
  });

  if (!jobListing || jobListing.employerId !== employer.id) {
    return notFound();
  }

  return (
    <div className="container py-12 px-4 md:px-6 mx-auto max-w-7xl font-sans">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-10 overflow-x-auto whitespace-nowrap pb-2">
        <Link href="/employer/dashboard" className="hover:text-primary transition-colors flex items-center gap-1.5">
          <Home className="h-3 w-3" /> Dashboard
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/employer/dashboard?tab=jobs" className="hover:text-primary transition-colors">
          My Jobs
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-gray-900 border-b border-primary/30 pb-0.5">{jobListing.title}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-primary">Applications</span>
      </nav>

      {/* Header & Back Action */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div className="space-y-4">
           <Link href="/employer/dashboard?tab=jobs">
             <Button variant="ghost" className="rounded-xl h-10 px-4 -ml-4 font-black gap-2 text-gray-400 hover:text-primary hover:bg-primary/5 group">
                <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to All Jobs
             </Button>
           </Link>
           <h1 className="text-3xl md:text-5xl font-black tracking-tight text-gray-900 leading-tight">Review Applications</h1>
           <p className="text-xl font-medium text-gray-500 max-w-2xl leading-relaxed">
             Track and manage candidates for the <span className="text-primary font-black italic">"{jobListing.title}"</span> position.
           </p>
        </div>
        <Link href={`/jobs/${id}`} target="_blank">
          <Button variant="outline" className="rounded-2xl h-14 px-8 font-black gap-2 border-gray-200 shadow-xl shadow-gray-100/50 hover:bg-primary hover:text-white hover:border-primary transition-all">
            View Public Listing <ExternalLink className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Job Summary Card */}
      <Card className="border-none shadow-2xl shadow-gray-200/50 rounded-[2.5rem] bg-gradient-to-br from-white via-white to-gray-50/50 overflow-hidden mb-12">
        <CardContent className="p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
             <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary/60">
                   <Briefcase className="h-3 w-3" /> Position Type
                </div>
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary font-black text-xl">
                      {jobListing.title.charAt(0)}
                   </div>
                   <div>
                      <h4 className="font-bold text-gray-900">{jobListing.title}</h4>
                      <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600 border-emerald-100 py-0.5 mt-1">
                        {jobListing.jobType.replace("_", " ")}
                      </Badge>
                   </div>
                </div>
             </div>

             <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
                   <MapPin className="h-3 w-3" /> Location
                </div>
                <p className="text-lg font-black text-gray-900">{jobListing.location}</p>
                <p className="text-xs font-bold text-gray-400">Remote eligible if applicable</p>
             </div>

             <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
                   <Clock className="h-3 w-3" /> Posted Date
                </div>
                <p className="text-lg font-black text-gray-900">{new Date(jobListing.postedAt).toLocaleDateString()}</p>
                <p className="text-xs font-bold text-gray-400">Live since {formatDistance(new Date(jobListing.postedAt), new Date(), { addSuffix: true })}</p>
             </div>

             <div className="space-y-3">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
                   <Users className="h-3 w-3" /> Total Pipeline
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-4xl font-black text-gray-900">{jobListing._count.applications}</p>
                  <div className="h-8 w-[2px] bg-gray-100" />
                  <p className="text-xs font-bold text-gray-400 leading-tight">Total active<br />applications</p>
                </div>
             </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Interactive Board */}
      <JobApplicationsBoard jobId={id} />
    </div>
  );
}

// Helper to avoid build error
function formatDistance(from: Date, to: Date, options?: { addSuffix?: boolean }) {
  const diff = Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "today";
  if (diff === 1) return "yesterday";
  return `${diff} days ago`;
}
