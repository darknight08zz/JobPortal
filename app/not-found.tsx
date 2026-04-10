"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Briefcase, ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 md:px-0 font-sans">
      <div className="space-y-6 text-center max-w-lg">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center animate-bounce">
             <Briefcase className="h-10 w-10 text-primary" />
          </div>
        </div>
        
        <h1 className="text-8xl font-black tracking-tighter text-primary/20">404</h1>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-gray-900 leading-tight">Oops! Page not found</h2>
          <p className="text-gray-500 font-medium">
            The opportunity you're looking for might have moved, or the link is broken. Let's get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <Link href="/">
            <Button className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold gap-2 shadow-lg shadow-primary/20">
              <Home className="h-4 w-4" />
              Return Home
            </Button>
          </Link>
          <Button 
            variant="ghost" 
            className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold gap-2 text-gray-400 hover:text-primary transition-colors"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
