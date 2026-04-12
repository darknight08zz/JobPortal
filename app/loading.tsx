import { BriefcaseBusiness, Loader2 } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="fixed inset-0 min-h-screen z-[9999] bg-background flex flex-col items-center justify-center font-sans">
      <div className="relative flex items-center justify-center">
        {/* Animated Spinners */}
        <div className="absolute w-32 h-32 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
        <div className="absolute w-24 h-24 border-4 border-muted/50 border-r-primary/40 rounded-full animate-spin [animation-duration:3s]" />
        
        {/* Logo Icon */}
        <div className="relative z-10 w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/40 animate-pulse">
          <BriefcaseBusiness className="h-8 w-8" />
        </div>
      </div>

      {/* Loading Text */}
      <div className="mt-12 text-center space-y-2">
        <h3 className="text-xl font-black tracking-tight text-foreground flex items-center gap-2">
          JobPortal
          <span className="inline-block w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
          <span className="inline-block w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
          <span className="inline-block w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
        </h3>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">
           Connecting Opportunities
        </p>
      </div>
    </div>
  );
}
