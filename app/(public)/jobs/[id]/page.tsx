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
import { 
  ArrowLeft, 
  MapPin, 
  IndianRupee, 
  Clock, 
  Building, 
  Briefcase, 
  Globe,
  ChevronRight,
  Sparkles,
  Trophy,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ApplyButton from "@/components/ApplyButton";
import { ShareButton } from "@/components/ShareButton";
import { Metadata } from "next";
import { formatRelativeTime } from "@/lib/date";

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

  return {
    title: `${job.title} | ${job.employer.companyName}`,
    description: job.description.slice(0, 160),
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

  if (!job) notFound();

  const session = await getServerSession(authOptions);
  const userRole = session?.user ? (session.user as any).role : null;
  
  // Check if seeker has already applied
  let hasApplied = false;
  if (session?.user && userRole === "JOB_SEEKER") {
    const seeker = await db.jobSeekerProfile.findUnique({
      where: { userId: (session.user as any).id },
    });
    if (seeker) {
      hasApplied = job.applications.some((a) => a.jobSeekerId === seeker.id);
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="bg-background min-h-screen font-sans">
      <div className="container mx-auto px-4 md:px-8 pt-32 pb-10 max-w-[1400px]">
        {/* Breadcrumb */}
        <Link 
          href="/jobs" 
          className="group inline-flex items-center text-sm font-black text-muted-foreground hover:text-primary mb-12 transition-all uppercase tracking-widest"
        >
          <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Back to list
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Content (Left) */}
          <div className="lg:col-span-8 space-y-12">
            <div className="bg-card p-8 md:p-12 rounded-[3rem] border border-border shadow-sm space-y-8">
              {/* Job Header */}
              <div className="space-y-6">
                 <div className="flex flex-wrap items-center gap-3">
                    <Badge className="bg-primary/5 text-primary border-primary/10 font-black uppercase tracking-widest px-4 py-1.5 rounded-xl">
                       {job.jobType.replace("_", " ")}
                    </Badge>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                       <Clock className="h-3.5 w-3.5" /> 
                       Posted {formatRelativeTime(job.postedAt)}
                    </div>
                 </div>

                 <div className="space-y-4">
                    <h1 className="text-4xl md:text-6xl font-black text-foreground leading-[1.1] tracking-tight">
                       {job.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
                       <div className="flex items-center gap-3 font-black text-foreground">
                          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-primary text-xl border border-border">
                             {job.employer.companyName.charAt(0)}
                          </div>
                          {job.employer.companyName}
                       </div>
                       <div className="flex items-center gap-2 text-muted-foreground font-bold">
                          <MapPin className="h-4 w-4 text-primary/60" /> {job.location}
                       </div>
                       {job.salaryMax && (
                         <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-black text-sm">
                            <IndianRupee className="h-4 w-4" /> 
                            {job.salaryMin ? `${formatCurrency(job.salaryMin)} – ` : ""}{formatCurrency(job.salaryMax)}
                         </div>
                       )}
                    </div>
                 </div>
              </div>

              <Separator className="bg-border" />

              {/* Description */}
              <div className="space-y-8">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                      <Sparkles className="h-5 w-5 text-orange-500" />
                   </div>
                   <h2 className="text-2xl font-black text-foreground tracking-tight">Overview</h2>
                </div>
                <div className="text-muted-foreground leading-relaxed font-medium whitespace-pre-wrap text-lg opacity-90">
                  {job.description}
                </div>
              </div>

              {/* Responsibilities & Qualifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                       <Trophy className="h-5 w-5 text-blue-500" />
                    </div>
                    <h3 className="text-xl font-black text-foreground tracking-tight">Qualifications</h3>
                  </div>
                  <ul className="space-y-4">
                    {job.qualifications.map((item, i) => (
                      <li key={i} className="flex items-start gap-4 text-muted-foreground font-bold text-sm leading-relaxed">
                         <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0 shadow-sm shadow-primary/40" />
                         {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                       <Briefcase className="h-5 w-5 text-purple-500" />
                    </div>
                    <h3 className="text-xl font-black text-foreground tracking-tight">Responsibilities</h3>
                  </div>
                  <ul className="space-y-4">
                    {job.responsibilities.map((item, i) => (
                      <li key={i} className="flex items-start gap-4 text-muted-foreground font-bold text-sm leading-relaxed">
                         <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0 shadow-sm shadow-primary/40" />
                         {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar (Right) */}
          <aside className="lg:col-span-4 space-y-8 sticky top-24">
            <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-primary/5 p-8 space-y-8 bg-card overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-2 bg-primary/20" />
              
              <div className="space-y-2">
                 <h3 className="text-2xl font-black text-foreground tracking-tight">Love this role?</h3>
                 <p className="text-muted-foreground font-bold text-sm leading-relaxed uppercase tracking-tighter">
                   Join the team at {job.employer.companyName}
                 </p>
              </div>

              <div className="space-y-4">
                <ApplyButton jobId={job.id} userRole={userRole} hasAppliedInitial={hasApplied} />
                <ShareButton title={job.title} />
              </div>

              <Separator className="bg-border" />

              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                 <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Hiring active
                 </div>
                 <div className="flex items-center gap-2">
                    {job.applications.length} Applicants
                 </div>
              </div>
            </Card>

            <Card className="rounded-[2.5rem] border-border shadow-sm p-8 space-y-6 bg-card">
              <h3 className="text-lg font-black text-foreground tracking-tight flex items-center gap-3">
                 <Building className="h-5 w-5 text-primary" /> About Company
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                   <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-primary font-black text-2xl border border-border">
                      {job.employer.companyName.charAt(0)}
                   </div>
                   <div className="min-w-0">
                      <p className="font-black text-foreground truncate">{job.employer.companyName}</p>
                      <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-border mt-1">
                         {job.employer.industry || "Software"}
                      </Badge>
                   </div>
                </div>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed line-clamp-4 italic">
                  "{job.employer.description || "A standard-setting organization committed to excellence."}"
                </p>
                {job.employer.companyWebsite && (
                  <Link 
                    href={job.employer.companyWebsite} 
                    target="_blank" 
                    className="flex items-center justify-between w-full h-12 px-6 rounded-xl bg-muted border border-border font-black text-[10px] uppercase tracking-widest text-foreground hover:text-primary hover:bg-card transition-all group"
                  >
                    Visit Website <Globe className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                )}
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
