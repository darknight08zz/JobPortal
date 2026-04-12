import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";

export function LandingCTA() {
  return (
    <section className="py-24 px-4 font-sans max-w-7xl mx-auto">
      <div className="bg-gray-900 rounded-[3rem] p-12 md:p-24 text-center space-y-10 relative overflow-hidden shadow-2xl shadow-gray-900/40">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent -z-0 opacity-50" />
        <div className="absolute bottom-0 left-0 w-1/2 h-full bg-gradient-to-r from-emerald-500/5 to-transparent -z-0 opacity-50" />
        
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white animate-pulse">
            <Zap className="h-4 w-4 fill-primary text-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest">Get started today</span>
          </div>
          
          <h2 className="text-4xl md:text-7xl font-black tracking-tight text-white leading-tight">
            Ready to take the <br /> <span className="text-primary italic">next step?</span>
          </h2>
          
          <p className="text-xl md:text-2xl font-medium text-white/70 max-w-2xl mx-auto leading-relaxed">
            Join thousands of teams and professionals thriving on our platform. 
            The future of your career or company starts here.
          </p>
        </div>

        <div className="relative z-10 pt-6">
          <Link href="/register">
            <Button className="h-16 px-12 rounded-2xl font-black text-xl bg-white text-gray-900 hover:bg-gray-100 hover:scale-[1.05] active:scale-[0.98] transition-all shadow-xl shadow-white/5">
              Get Started for Free <ArrowRight className="ml-3 h-6 w-6" />
            </Button>
          </Link>
          <p className="text-white/40 font-bold text-sm mt-6">
            No credit card required · Free forever for seekers · 14-day employer trial
          </p>
        </div>
      </div>
    </section>
  );
}
