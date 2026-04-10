import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  ArrowLeft,
  Building,
  CheckCircle2,
  Calendar,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ApplyButton from "@/components/ApplyButton";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const job = await db.jobListing.findUnique({
    where: { id },
    include: { employer: true },
  });

  if (!job) return { title: "Job Not Found" };

  const description = job.description.slice(0, 160) + "...";

  return {
    title: `${job.title} at ${job.employer.companyName}`,
    description,
    openGraph: {
      title: `${job.title} at ${job.employer.companyName}`,
      description,
      type: "article",
    },
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await db.jobListing.findUnique({
    where: { id },
    include: {
      employer: true,
      applications: true,
    },
  });

  if (!job) {
    notFound();
  }

  const session = await getServerSession(authOptions);
  const userRole = session?.user ? (session.user as any).role : null;
  const isOwner = session?.user && userRole === "EMPLOYER" && (session.user as any).id === job.employer.userId;

  // Check if seeker has already applied
  let hasApplied = false;
  let applicationStatus = null;
  
  if (session?.user && userRole === "JOB_SEEKER") {
    const seeker = await db.jobSeekerProfile.findUnique({
      where: { userId: (session.user as any).id },
    });
    
    if (seeker) {
      const application = job.applications.find((a) => a.jobSeekerId === seeker.id);
      hasApplied = !!application;
      applicationStatus = application?.status;
    }
  }

  const statusColors = {
    APPLIED: "bg-blue-50 text-blue-700 border-blue-100",
    REVIEWED: "bg-purple-50 text-purple-700 border-purple-100",
    SHORTLISTED: "bg-amber-50 text-amber-700 border-amber-100",
    REJECTED: "bg-rose-50 text-rose-700 border-rose-100",
    ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-100",
  };

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-6xl font-sans">
      <Link 
        href="/jobs" 
        className="group inline-flex items-center text-sm font-bold text-gray-400 hover:text-primary mb-10 transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to search
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-10">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5 font-black uppercase tracking-widest px-3 py-1">
                {job.jobType.replace("_", " ").toLowerCase()}
              </Badge>
              <div className="flex items-center gap-1.5 text-gray-400 text-xs font-bold uppercase tracking-wider">
                <Calendar className="h-3.5 w-3.5" /> Posted {new Date(job.postedAt).toLocaleDateString()}
              </div>
            </div>
            
            <div className="space-y-2">
               <h1 className="text-5xl font-black tracking-tight text-gray-900 leading-[1.1]">{job.title}</h1>
               <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                 <div className="flex items-center gap-2 font-black text-gray-900 text-lg">
                   <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-primary text-sm">
                      {job.employer.companyName.charAt(0)}
                   </div>
                   {job.employer.companyName}
                 </div>
                 <div className="flex items-center gap-1.5 text-gray-500 font-bold">
                   <MapPin className="h-4 w-4 text-primary/60" /> {job.location}
                 </div>
               </div>
            </div>

            <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-50/50 rounded-xl border border-emerald-100">
               <DollarSign className="h-5 w-5 text-emerald-500" />
               <span className="text-xl font-black text-emerald-700">
                  {job.salaryMin ? `${job.salaryMin.toLocaleString()}` : "N/A"} - {job.salaryMax ? `${job.salaryMax.toLocaleString()}` : "N/A"} 
                  <span className="ml-1 text-sm opacity-60 uppercase">{job.currency} / Mo</span>
               </span>
            </div>
          </div>

          <Separator className="opacity-50" />

          <div className="space-y-6">
            <h2 className="text-3xl font-black tracking-tight text-gray-900">About the Role</h2>
            <div className="text-gray-600 leading-relaxed font-medium whitespace-pre-wrap text-lg">
              {job.description}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
            <div className="space-y-6">
              <h3 className="text-xl font-black flex items-center gap-3 text-gray-900">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                   <CheckCircle2 className="h-4 w-4 text-primary" />
                </div>
                Qualifications
              </h3>
              <ul className="space-y-4">
                {job.qualifications.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-600 font-bold">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2.5 shrink-0" />
                     {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <h3 className="text-xl font-black flex items-center gap-3 text-gray-900">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                </div>
                Responsibilities
              </h3>
              <ul className="space-y-4">
                {job.responsibilities.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-600 font-bold">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2.5 shrink-0" />
                     {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sidebar / Application Card */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="shadow-2xl shadow-primary/5 border-primary/5 rounded-3xl overflow-hidden sticky top-24">
            <CardHeader className="bg-primary/5 pb-8 pt-10 px-8">
              <CardTitle className="text-2xl font-black">Interested in this role?</CardTitle>
              <CardDescription className="text-base font-medium mt-2">
                Join {job.employer.companyName} and grow your career.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-8 space-y-6">
              {isOwner ? (
                <Link href={`/jobs/${job.id}/edit`} className="w-full">
                  <Button className="w-full h-14 rounded-2xl text-lg font-black" variant="outline">Edit Listing</Button>
                </Link>
              ) : hasApplied ? (
                <div className={cn(
                  "border p-6 rounded-2xl flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500",
                  statusColors[applicationStatus as keyof typeof statusColors] || "bg-gray-50"
                )}>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 shrink-0" />
                    <div className="space-y-0.5">
                      <p className="font-black text-lg">Already Applied</p>
                      <Badge variant="outline" className="bg-white/50 border-current/20 font-black text-[10px] uppercase tracking-widest px-2">
                        Status: {applicationStatus}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm font-bold opacity-80 leading-relaxed">
                    Your application is currently being reviewed. We'll notify you once there's an update.
                  </p>
                </div>
              ) : (
                <ApplyButton jobId={job.id} userRole={userRole} />
              )}
            </CardContent>
            <CardFooter className="bg-gray-50/50 py-6 px-8 flex flex-col gap-4 border-t border-gray-100">
              <div className="flex items-center justify-between w-full text-xs font-bold text-gray-400 uppercase tracking-widest">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Job active</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" />
                  <span>{job.applications.length} Applicants</span>
                </div>
              </div>
            </CardFooter>
          </Card>

          <Card className="rounded-3xl border-gray-100 shadow-sm overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-black">About the Company</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                 <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-xl text-primary font-black border border-gray-100">
                   {job.employer.companyName.charAt(0)}
                 </div>
                 <div>
                    <p className="font-black text-gray-900 leading-none">{job.employer.companyName}</p>
                    <p className="text-xs text-gray-400 font-bold mt-1">{job.employer.industry || "Technology Company"}</p>
                 </div>
              </div>
              <p className="text-gray-500 font-medium text-sm leading-relaxed line-clamp-4">
                {job.employer.description || "A forward-thinking company looking for top talent."}
              </p>
              {job.employer.companyWebsite && (
                <a 
                  href={job.employer.companyWebsite} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-primary font-black text-sm hover:underline translate-y-2"
                >
                  Visit Website <ChevronRight className="h-4 w-4 ml-1" />
                </a>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
