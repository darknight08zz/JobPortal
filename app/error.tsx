"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCcw, Home } from "lucide-react";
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
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 md:px-0 font-sans">
      <div className="space-y-8 text-center max-w-lg">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-3xl bg-rose-50 flex items-center justify-center animate-pulse">
             <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>
        </div>
        
        <div className="space-y-3">
          <h1 className="text-3xl font-black text-gray-900 leading-tight tracking-tight">Something went wrong</h1>
          <p className="text-gray-500 font-medium leading-relaxed">
            We encountered an unexpected error while processing your request. Our team has been notified.
          </p>
          {process.env.NODE_ENV === "development" && (
            <div className="mt-4 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-left overflow-hidden">
               <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Error Details (Dev Only)</p>
               <pre className="text-xs text-rose-600 font-mono whitespace-pre-wrap truncate">
                  {error.message || "Unknown error"}
                  {error.digest && `\nDigest: ${error.digest}`}
               </pre>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Button 
            onClick={() => reset()}
            className="w-full sm:w-auto h-14 px-8 rounded-2xl font-black gap-2 shadow-xl shadow-primary/10 transition-all hover:scale-[1.02] active:scale-95"
          >
            <RefreshCcw className="h-5 w-5" />
            Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto h-14 px-8 rounded-2xl font-black gap-2 border-gray-100">
              <Home className="h-5 w-5" />
              Return Home
            </Button>
          </Link>
        </div>
        
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">
           Internal Server Error (500)
        </p>
      </div>
    </div>
  );
}
