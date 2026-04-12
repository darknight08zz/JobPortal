import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, IndianRupee, Briefcase, CheckCircle2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/date";
import { cn } from "@/lib/utils";

interface JobCardProps {
  job: any; // Ideally this would be a proper JobListing type with employer and applications
}

export function JobCard({ job }: JobCardProps) {
  const hasApplied = job.applications?.length > 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className={cn(
      "bg-card p-6 md:p-8 rounded-[2rem] border border-border hover:border-primary/20 hover:shadow-2xl hover:shadow-primary/5 transition-all group relative overflow-hidden",
      hasApplied && "bg-muted/30"
    )}>
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        {/* Company Avatar */}
        <div className="w-16 h-16 rounded-2xl bg-muted border border-border flex items-center justify-center text-primary font-black text-2xl shrink-0 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 transition-all duration-300">
          {job.employer?.companyName?.charAt(0) || "J"}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="space-y-1">
            <h3 className="text-xl md:text-2xl font-black text-foreground leading-tight group-hover:text-primary transition-colors truncate">
              {job.title}
            </h3>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              {job.employer?.companyName}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
             <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted border border-border text-[10px] font-black uppercase tracking-widest text-muted-foreground" aria-label={`Location: ${job.location}`}>
               <MapPin className="h-3.5 w-3.5 text-primary/60" aria-hidden="true" /> {job.location}
             </div>

             <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/5 border border-primary/10 text-[10px] font-black uppercase tracking-widest text-primary" aria-label={`Job type: ${job.jobType.replace("_", " ")}`}>
               <Briefcase className="h-3.5 w-3.5" aria-hidden="true" /> {job.jobType.replace("_", " ")}
             </div>

             {job.salaryMax && (
               <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400" aria-label={`Salary range: ${job.salaryMin ? `${formatCurrency(job.salaryMin)} to ` : ""}${formatCurrency(job.salaryMax)}`}>
                 <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" /> 
                 {job.salaryMin ? `${formatCurrency(job.salaryMin)} – ` : ""}{formatCurrency(job.salaryMax)}
               </div>

             )}
          </div>
        </div>

        {/* Desktop Meta & Action */}
        <div className="flex flex-col items-start md:items-end justify-center gap-4 border-t md:border-t-0 pt-4 md:pt-0">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <Clock className="h-3.5 w-3.5" />
            {formatRelativeTime(new Date(job.postedAt))}
          </div>
          
          {hasApplied ? (
            <Badge 
              className="h-12 px-6 rounded-xl bg-emerald-500 text-white font-black uppercase tracking-widest gap-2 animate-in zoom-in-95 fill-mode-forwards"
              aria-label="You have already applied for this job"
            >
               <CheckCircle2 className="h-5 w-5" aria-hidden="true" /> Applied
            </Badge>
          ) : (
            <Link href={`/jobs/${job.id}`} className="w-full md:w-auto">
              <Button className="w-full md:w-auto h-12 px-8 rounded-xl font-black text-sm uppercase tracking-widest bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-lg shadow-primary/10">
                View & Apply
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
