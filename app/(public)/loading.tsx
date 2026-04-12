import { Loader2 } from "lucide-react";

export default function PublicLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-12">
      <div className="relative">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <div className="absolute inset-0 h-10 w-10 border-4 border-primary/10 rounded-full" />
      </div>
      <p className="mt-4 text-sm font-bold text-muted-foreground animate-pulse">
        Loading latest opportunities...
      </p>
    </div>
  );
}
