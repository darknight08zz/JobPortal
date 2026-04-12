import { Loader2, BriefcaseBusiness } from "lucide-react";

export default function EmployerLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-12">
      <div className="relative flex items-center justify-center">
        <Loader2 className="h-12 w-12 text-primary animate-spin" />
        <BriefcaseBusiness className="absolute h-5 w-5 text-primary/40" />
      </div>
      <div className="mt-6 text-center space-y-1">
        <p className="text-lg font-black tracking-tight text-gray-900">Managing Talent</p>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 animate-pulse">
          Fetching your listings...
        </p>
      </div>
    </div>
  );
}
