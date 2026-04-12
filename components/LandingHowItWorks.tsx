import { 
  Search, 
  FileText, 
  CheckCircle, 
  PenLine, 
  Users, 
  BadgeCheck,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

const seekerSteps = [
  {
    title: "Search Thousands of Jobs",
    description: "Browse curated listings from top companies in tech, design, and business.",
    icon: Search,
  },
  {
    title: "Apply with One Click",
    description: "Submit your profile and resume instantly directly to company recruiters.",
    icon: FileText,
  },
  {
    title: "Land Your Dream Role",
    description: "Track your applications and get hired by world-class organizations.",
    icon: CheckCircle,
  },
];

const employerSteps = [
  {
    title: "Post Your Opening",
    description: "Create rich, detailed job listings that attract high-quality candidates.",
    icon: PenLine,
  },
  {
    title: "Track Your Candidates",
    description: "Organize applicants in our intuitive Kanban board and streamline your hiring process.",
    icon: Users,
  },
  {
    title: "Hire Top Talent",
    description: "Finalize selections and grow your team with perfectly matched individuals.",
    icon: BadgeCheck,
  },
];

export function LandingHowItWorks() {
  return (
    <section className="py-24 bg-background font-sans overflow-hidden">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-primary">The Process</h2>
          <h3 className="text-4xl md:text-6xl font-black tracking-tight text-foreground leading-tight">
            How JobPortal Works
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24">
          {/* For Seekers */}
          <div className="space-y-12">
            <div className="flex items-center gap-4">
               <div className="h-[2px] w-8 bg-primary rounded-full" />
               <h4 className="text-2xl font-black text-foreground uppercase tracking-tight">For Job Seekers</h4>
            </div>
            
            <div className="space-y-12 relative">
              {/* Connector Line */}
              <div className="absolute left-8 top-10 bottom-10 w-[2px] bg-gradient-to-b from-primary/20 via-primary/10 to-transparent hidden md:block" />
              
              {seekerSteps.map((step, index) => (
                <div key={index} className="flex gap-6 relative group">
                  <div className="w-16 h-16 rounded-[1.25rem] bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all z-10 shrink-0">
                    <step.icon className="h-7 w-7" />
                  </div>
                  <div className="space-y-2 pt-2">
                    <h5 className="text-xl font-black text-foreground flex items-center gap-3">
                      <span className="text-[10px] bg-muted text-muted-foreground w-5 h-5 rounded-full flex items-center justify-center font-black">{index + 1}</span>
                      {step.title}
                    </h5>
                    <p className="text-muted-foreground font-medium leading-relaxed max-w-sm">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* For Employers */}
          <div className="space-y-12">
            <div className="flex items-center gap-4">
               <div className="h-[2px] w-8 bg-primary rounded-full" />
               <h4 className="text-2xl font-black text-foreground uppercase tracking-tight">For Employers</h4>
            </div>
            
            <div className="space-y-12 relative">
              {/* Connector Line */}
              <div className="absolute left-8 top-10 bottom-10 w-[2px] bg-gradient-to-b from-primary/20 via-primary/10 to-transparent hidden md:block" />
              
              {employerSteps.map((step, index) => (
                <div key={index} className="flex gap-6 relative group">
                  <div className="w-16 h-16 rounded-[1.25rem] bg-muted flex items-center justify-center text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-all z-10 shrink-0">
                    <step.icon className="h-7 w-7" />
                  </div>
                  <div className="space-y-2 pt-2">
                    <h5 className="text-xl font-black text-foreground flex items-center gap-3">
                      <span className="text-[10px] bg-muted text-muted-foreground w-5 h-5 rounded-full flex items-center justify-center font-black">{index + 1}</span>
                      {step.title}
                    </h5>
                    <p className="text-muted-foreground font-medium leading-relaxed max-w-sm">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
