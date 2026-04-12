"use client";

import { useEffect } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw, ArrowLeft, BriefcaseBusiness, Terminal } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Critical Application Error:", error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center p-6 bg-muted/20">
        <div className="max-w-xl w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-rose-50 rounded-[2rem] flex items-center justify-center text-rose-500 mx-auto border-2 border-rose-100/50 shadow-inner">
              <AlertCircle className="h-12 w-12" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-white rounded-full flex items-center justify-center border-4 border-muted/20 shadow-lg">
               <RefreshCcw className="h-4 w-4 text-primary animate-spin-slow" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tight text-gray-900 italic">Something went wrong</h1>
              <p className="text-gray-500 font-medium leading-relaxed max-w-md mx-auto">
                {isDev 
                  ? "A rendering error occurred during development. See details below."
                  : "We've encountered a technical hiccup. Our engineering team has been alerted. Please try refreshing or return to the dashboard."
                }
              </p>
            </div>
            
            {isDev && (
              <div className="mt-6 p-6 bg-slate-950 rounded-2xl text-left border border-slate-800 shadow-2xl overflow-hidden group">
                 <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                       <Terminal className="h-4 w-4 text-emerald-400" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Developer Diagnostic</span>
                    </div>
                    {error.digest && (
                      <span className="text-[10px] font-mono text-slate-500">ID: {error.digest}</span>
                    )}
                 </div>
                 <pre className="text-xs text-rose-400 font-mono whitespace-pre-wrap max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800">
                    {error.stack || error.message || "No stack trace available."}
                 </pre>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center pt-6">
            <Button 
              onClick={() => reset()}
              className="w-full sm:w-auto h-14 px-10 rounded-2xl font-black flex items-center gap-3 shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all bg-primary text-white"
            >
              <RefreshCcw className="h-5 w-5" />
              Attempt Recovery
            </Button>
            <Link href="/" className="w-full sm:w-auto">
              <Button variant="ghost" className="w-full sm:w-auto h-14 px-10 rounded-2xl font-black flex items-center gap-3 text-muted-foreground hover:text-primary hover:bg-white transition-all">
                <ArrowLeft className="h-5 w-5" />
                Go Back Home
              </Button>
            </Link>
          </div>

          <div className="pt-16 flex items-center justify-center gap-3 text-gray-400 grayscale opacity-50">
            <BriefcaseBusiness className="h-5 w-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">JobPortal Error Core v1.0</span>
          </div>
        </div>
      </main>
    </div>
  );
}
