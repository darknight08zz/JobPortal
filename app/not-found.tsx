import Link from "next/link";
import { PublicNavbar } from "@/components/PublicNavbar";
import { Button } from "@/components/ui/button";
import { BriefcaseBusiness, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center p-6 bg-muted/20">
        <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center text-primary mx-auto">
              <Search className="h-12 w-12" />
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-full flex items-center justify-center border-4 border-muted/20 shadow-sm">
              <span className="text-lg font-black text-primary">?</span>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-5xl font-black tracking-tight text-gray-900 italic">404</h1>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Oops! Page not found</h2>
            <p className="text-gray-500 font-medium leading-relaxed max-w-sm mx-auto">
              The opportunity you're looking for might have been filled or the link has moved. Let's get you back to the hub.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center pt-4">
            <Link href="/" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
            <Link href="/jobs" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold border-gray-200 hover:bg-white hover:border-primary transition-colors">
                Browse Jobs
              </Button>
            </Link>
          </div>

          <div className="pt-12 flex items-center justify-center gap-2 text-gray-400">
            <BriefcaseBusiness className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">JobPortal Internal</span>
          </div>
        </div>
      </main>
    </div>
  );
}
