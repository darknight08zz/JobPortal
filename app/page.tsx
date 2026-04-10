import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Briefcase, 
  Search, 
  Users, 
  CheckCircle, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Globe, 
  Building2,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  DollarSign
} from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

export default async function Home() {
  // Fetch stats and featured jobs
  const [jobCount, companyCount, seekerCount, featuredJobs] = await Promise.all([
    db.jobListing.count(),
    db.employerProfile.count(),
    db.jobSeekerProfile.count(),
    db.jobListing.findMany({
      take: 6,
      orderBy: { postedAt: "desc" },
      include: { employer: true }
    })
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans scroll-smooth">
      <main className="flex-1">
        {/* Modern Hero Section */}
        <section className="relative pt-24 pb-32 md:pt-40 md:pb-48 overflow-hidden bg-slate-950">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/50 to-slate-950" />
          
          {/* Animated Glows */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute top-1/2 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />

          <div className="container relative px-4 md:px-6 mx-auto text-center z-10">
            <Badge variant="outline" className="mb-6 px-4 py-1.5 border-primary/30 bg-primary/5 text-primary-foreground font-black uppercase tracking-widest text-[10px] animate-in fade-in slide-in-from-bottom-2 duration-700">
               <Zap className="h-3 w-3 mr-2 fill-primary" /> The Future of Hiring is Here
            </Badge>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-white mb-8 text-balance leading-[0.9]">
              Find Your Dream Job <br className="hidden md:block" />
              <span className="text-primary underline decoration-primary/30 underline-offset-8">Without the Noise.</span>
            </h1>
            <p className="mx-auto max-w-[800px] text-gray-400 text-lg md:text-xl mb-12 text-balance font-medium leading-relaxed">
              Skip the generic boards. Connect directly with top companies through our data-driven matchmaking and professional network.
            </p>
            <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
              <Link href="/jobs" className="w-full sm:w-auto">
                <Button size="lg" className="h-16 px-10 rounded-2xl text-lg font-black shadow-2xl shadow-primary/20 transition-all hover:scale-[1.03] active:scale-95 w-full">
                  Explore Opportunities <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/employer/dashboard" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="h-16 px-10 rounded-2xl text-lg font-black border-white/10 text-white hover:bg-white/5 w-full">
                  Post a Job Listing
                </Button>
              </Link>
            </div>

            {/* Platform Stats */}
            <div className="mt-20 grid grid-cols-2 md:grid-cols-3 gap-8 max-w-4xl mx-auto border-t border-white/5 pt-12">
               <div className="text-center">
                  <p className="text-4xl md:text-5xl font-black text-white mb-1">{jobCount > 500 ? "500+" : jobCount}+</p>
                  <p className="text-xs md:text-sm font-black uppercase tracking-widest text-gray-500">Jobs Listed</p>
               </div>
               <div className="text-center">
                  <p className="text-4xl md:text-5xl font-black text-white mb-1">{companyCount > 200 ? "200+" : companyCount}+</p>
                  <p className="text-xs md:text-sm font-black uppercase tracking-widest text-gray-500">Verified Companies</p>
               </div>
               <div className="text-center col-span-2 md:col-span-1 border-t md:border-t-0 md:border-l border-white/5 pt-8 md:pt-0">
                  <p className="text-4xl md:text-5xl font-black text-white mb-1">{seekerCount > 1000 ? "1K+" : seekerCount}+</p>
                  <p className="text-xs md:text-sm font-black uppercase tracking-widest text-gray-500">Pro Job Seekers</p>
               </div>
            </div>
          </div>
        </section>

        {/* Brand Section */}
        <section className="py-12 bg-white border-y border-gray-100 overflow-hidden">
           <div className="container px-4 mx-auto">
              <p className="text-center text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-8">Trusted by industry leaders across the globe</p>
              <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-10 grayscale opacity-40 hover:opacity-100 transition-all">
                <span className="text-2xl font-black tracking-tighter text-gray-900 border-b-4 border-primary/20 pb-1">GOOGLE</span>
                <span className="text-2xl font-black tracking-tighter text-gray-900">VERCEL.</span>
                <span className="text-2xl font-black tracking-tighter text-gray-900">STRIPE</span>
                <span className="text-2xl font-black tracking-tighter text-gray-900 border-x-4 border-gray-100 px-4">MICROSOFT</span>
                <span className="text-2xl font-black tracking-tighter text-gray-900">META</span>
              </div>
           </div>
        </section>

        {/* How it Works Section */}
        <section className="py-32 bg-gray-50/50 relative">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 mb-6 leading-tight">Your Journey to the <br />Top Starts Here</h2>
              <p className="text-gray-500 font-medium max-w-[650px] mx-auto text-lg">
                Whether you're looking for your next career move or your next star employee, we've simplified the process.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
               {/* Job Seekers */}
               <div className="space-y-12">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                        <Users className="h-6 w-6" />
                     </div>
                     <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight italic">For Job Seekers</h3>
                  </div>
                  <div className="space-y-8 pl-4 border-l-2 border-gray-100">
                     {[
                       { step: "01", title: "Build Your Identity", desc: "Create a rich profile with your skills, experience, and professional resume." },
                       { step: "02", title: "Smart Discovery", desc: "Use our advanced filters to find remote, hybrid, or local roles tailored to you." },
                       { step: "03", title: "Quick Apply", desc: "Apply with a single click and track your status in real-time on your dashboard." }
                     ].map((item, i) => (
                       <div key={i} className="relative group">
                          <span className="absolute -left-10 top-0 text-3xl font-black text-primary/10 group-hover:text-primary/20 transition-colors uppercase">{item.step}</span>
                          <h4 className="text-xl font-bold mb-2 group-hover:translate-x-1 transition-transform">{item.title}</h4>
                          <p className="text-gray-500 font-medium">{item.desc}</p>
                       </div>
                     ))}
                  </div>
                  <Link href="/register?role=seeker">
                    <Button variant="default" className="rounded-xl h-12 px-8 font-bold mt-4 shadow-lg">Get Started as Seeker</Button>
                  </Link>
               </div>

               {/* Employers */}
               <div className="space-y-12">
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg shadow-slate-900/20">
                        <Building2 className="h-6 w-6" />
                     </div>
                     <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight italic">For Employers</h3>
                  </div>
                  <div className="space-y-8 pl-4 border-l-2 border-gray-100">
                     {[
                       { step: "01", title: "Post a Listing", desc: "Describe the role, set requirements, and reach our community of 1000+ experts." },
                       { step: "02", title: "Manage Pipeline", desc: "Review candidates, view resumes, and update application statuses instantly." },
                       { step: "03", title: "Secure Hires", desc: "Connect with the perfect candidate and grow your team with confidence." }
                     ].map((item, i) => (
                       <div key={i} className="relative group">
                          <span className="absolute -left-10 top-0 text-3xl font-black text-slate-900/10 group-hover:text-slate-900/20 transition-colors uppercase">{item.step}</span>
                          <h4 className="text-xl font-bold mb-2 group-hover:translate-x-1 transition-transform">{item.title}</h4>
                          <p className="text-gray-500 font-medium">{item.desc}</p>
                       </div>
                     ))}
                  </div>
                  <Link href="/register?role=employer">
                    <Button variant="outline" className="rounded-xl h-12 px-8 font-bold mt-4 border-gray-200">Post Your First Job</Button>
                  </Link>
               </div>
            </div>
          </div>
        </section>

        {/* Featured Jobs Section */}
        <section className="py-32">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
               <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary font-black uppercase tracking-[0.2em] text-xs">
                     <TrendingUp className="h-4 w-4" /> Trending Roles
                  </div>
                  <h2 className="text-4xl font-black tracking-tight text-gray-900">Recently Posted Jobs</h2>
               </div>
               <Link href="/jobs">
                 <Button variant="ghost" className="font-black gap-2 h-12 rounded-xl group hover:text-primary">
                    View All Listings <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                 </Button>
               </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {featuredJobs.map((job) => (
                 <Card key={job.id} className="group border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] rounded-[2.5rem] overflow-hidden transition-all hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1">
                    <CardHeader className="p-8 pb-4">
                       <div className="flex justify-between items-start mb-6">
                          <div className="w-14 h-14 rounded-[1.25rem] bg-gray-50 flex items-center justify-center text-primary font-black text-xl border border-gray-100/50 group-hover:bg-primary/5 group-hover:border-primary/20 transition-colors">
                             {job.employer.companyName.charAt(0)}
                          </div>
                          <Badge variant="outline" className="font-black text-[10px] uppercase tracking-widest border-primary/20 text-primary bg-primary/5 py-1 px-3">
                             {job.jobType.replace("_", " ")}
                          </Badge>
                       </div>
                       <CardTitle className="text-2xl font-black text-gray-900 transition-colors group-hover:text-primary line-clamp-1">{job.title}</CardTitle>
                       <p className="text-sm font-bold text-gray-400 mt-1">{job.employer.companyName}</p>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 space-y-4">
                       <div className="flex flex-wrap gap-4 text-xs font-bold text-gray-500">
                          <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 opacity-60" /> {job.location}</div>
                          <div className="flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5 opacity-60 text-emerald-500" /> {job.salaryMin ? `${(job.salaryMin/1000).toFixed(0)}k - ${(job.salaryMax!/1000).toFixed(0)}k` : "Negotiable"}</div>
                       </div>
                       <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
                          {job.description}
                       </p>
                    </CardContent>
                    <CardFooter className="px-8 py-6 bg-gray-50/50 border-t border-gray-100/50 flex items-center justify-between">
                       <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">{formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}</span>
                       <Link href={`/jobs/${job.id}`}>
                          <Button size="sm" className="h-9 rounded-xl font-bold bg-white border border-gray-200 text-gray-900 shadow-sm hover:bg-primary hover:text-white hover:border-primary transition-all">Quick Apply</Button>
                       </Link>
                    </CardFooter>
                 </Card>
               ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="container px-4 md:px-6 mx-auto mb-32">
           <div className="relative rounded-[3rem] bg-slate-900 p-12 md:p-24 overflow-hidden text-center text-white shadow-2xl shadow-slate-900/20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-slate-900/10 rounded-full blur-3xl" />
              
              <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                 <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight text-white">Ready to make your <br />next big move?</h2>
                 <p className="text-lg md:text-xl font-medium text-white/80">Join 1,000+ professionals and top-tier companies finding their perfect match every single day.</p>
                 <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                    <Link href="/register">
                      <Button size="lg" className="h-16 px-10 rounded-2xl bg-white text-primary text-lg font-black hover:bg-gray-100 shadow-xl transition-all hover:scale-105 active:scale-95">Get Started Free</Button>
                    </Link>
                    <Link href="/jobs">
                      <Button size="lg" variant="ghost" className="h-16 px-10 rounded-2xl text-white text-lg font-black hover:bg-white/10">Browse All Jobs</Button>
                    </Link>
                 </div>
              </div>
           </div>
        </section>
      </main>

      {/* Modern Footer */}
      <footer className="bg-slate-950 text-gray-500 pt-24 pb-12 overflow-hidden border-t border-white/5">
        <div className="container px-4 md:px-6 mx-auto space-y-24">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              <div className="space-y-6">
                 <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                       <Briefcase className="h-6 w-6" />
                    </div>
                    <span className="text-2xl font-black text-white tracking-tighter">JobPortal</span>
                 </div>
                 <p className="text-sm font-medium leading-relaxed max-w-xs">
                    Connecting world-class talent with exceptional opportunities. The most efficient way to hire or be hired.
                 </p>
                 <div className="flex gap-4">
                    {[1,2,3,4].map(i => <div key={i} className="w-9 h-9 rounded-lg bg-white/5 border border-white/5 hover:bg-primary/20 hover:border-primary/30 transition-all cursor-pointer" />)}
                 </div>
              </div>

              <div>
                 <h4 className="text-sm font-black uppercase tracking-widest text-white mb-6">Discovery</h4>
                 <ul className="space-y-4 text-sm font-medium">
                    <li><Link href="/jobs" className="hover:text-primary transition-colors">Browse Jobs</Link></li>
                    <li><Link href="/jobs?type=FULL_TIME" className="hover:text-primary transition-colors">Full-time Roles</Link></li>
                    <li><Link href="/jobs?location=Remote" className="hover:text-primary transition-colors">Remote Positions</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Career Advice</Link></li>
                 </ul>
              </div>

              <div>
                 <h4 className="text-sm font-black uppercase tracking-widest text-white mb-6">Resources</h4>
                 <ul className="space-y-4 text-sm font-medium">
                    <li><Link href="/register" className="hover:text-primary transition-colors">Registration</Link></li>
                    <li><Link href="/login" className="hover:text-primary transition-colors">Candidate Login</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Employer Solutions</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Enterprise</Link></li>
                 </ul>
              </div>

              <div>
                 <h4 className="text-sm font-black uppercase tracking-widest text-white mb-6">Company</h4>
                 <ul className="space-y-4 text-sm font-medium">
                    <li><Link href="#" className="hover:text-primary transition-colors">About Us</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
                    <li><Link href="#" className="hover:text-primary transition-colors">Contact Support</Link></li>
                 </ul>
              </div>
           </div>

           <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-white/5 gap-6">
              <p className="text-xs font-bold uppercase tracking-widest">
                &copy; {new Date().getFullYear()} JobPortal Inc. All rights reserved.
              </p>
              <p className="text-xs font-bold uppercase tracking-widest">
                Crafted for excellence by the JobPortal Team.
              </p>
           </div>
        </div>
      </footer>
    </div>
  );
}
