import Link from "next/link";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, ArrowRight, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export async function LandingJobPreview() {
  const jobs = await db.jobListing.findMany({
    where: { isActive: true },
    take: 6,
    orderBy: { postedAt: "desc" },
    include: {
      employer: true,
    },
  });

  return (
    <section className="py-24 bg-muted/50 font-sans">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Live Opportunities</h2>
            <h3 className="text-3xl md:text-5xl font-black tracking-tight text-foreground">Recently Posted Jobs</h3>
          </div>
          <Link href="/jobs" className="group flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
            Browse all jobs <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div key={job.id} className="bg-card p-8 rounded-[2rem] border border-border hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all group">
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Company Info */}
                  <div className="w-14 h-14 rounded-2xl bg-muted border border-border flex items-center justify-center text-primary font-black text-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                    {job.employer.companyName.charAt(0)}
                  </div>

                  {/* Content */}
                  <div className="space-y-4 flex-1">
                    <div className="space-y-1">
                      <h4 className="text-xl font-black text-card-foreground group-hover:text-primary transition-colors">
                        {job.title}
                      </h4>
                      <p className="text-sm font-bold text-muted-foreground italic">
                        {job.employer.companyName}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-muted border border-border text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {job.location}
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-primary/5 border border-primary/10 text-[10px] font-black uppercase tracking-widest text-primary">
                        <Clock className="h-3 w-3" /> {job.jobType.replace("_", " ")}
                      </div>
                      {job.salaryMax && (
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                          ${job.salaryMin ? `${job.salaryMin / 1000}k - ` : ""}{job.salaryMax / 1000}k
                        </div>
                      )}
                    </div>

                    <div className="pt-4 flex justify-between items-center">
                      <Link href={`/jobs/${job.id}`} className="w-full">
                        <Button variant="outline" className="w-full rounded-xl font-black h-12 border-border hover:bg-primary hover:text-primary-foreground hover:border-primary group-hover:shadow-lg transition-all">
                          View Job Detail
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
             <div className="col-span-full py-20 text-center space-y-4">
                <Briefcase className="h-12 w-12 text-muted" />
                <p className="text-muted-foreground font-bold">No active jobs found. Check back later!</p>
             </div>
          )}
        </div>
      </div>
    </section>
  );
}
