"use client";

import { useSearchParams, useRouter } from "next/navigation";
import useSWR from "swr";
import { JobFilters } from "@/components/JobFilters";
import { JobCard } from "@/components/JobCard";
import { Pagination } from "@/components/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Filter, Search, Briefcase } from "lucide-react";
import { Suspense } from "react";
import { SWR_KEYS } from "@/lib/swrKeys";
import { EmptyState } from "@/components/EmptyState";


const fetcher = (url: string) => fetch(url).then((res) => res.json());


function JobsList() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const { data, error, isLoading } = useSWR(
    SWR_KEYS.jobs(searchParams.toString()),
    fetcher
  );


  const jobs = data?.data || [];
  const pagination = data?.pagination || { total: 0, page: 1, totalPages: 0 };

  const handleSortChange = (value: string | null) => {
    if (!value) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.set("page", "1");
    router.push(`/jobs?${params.toString()}`, { scroll: false });
  };

  if (error) return <div className="p-12 text-center text-rose-500 font-bold">Failed to load jobs</div>;

  return (
    <div className="space-y-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm">
        <div>
          <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">
            {isLoading ? "Searching..." : `Showing ${jobs.length} of ${pagination.total} jobs`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sort By</span>
          <Select defaultValue={searchParams.get("sort") || "recent"} onValueChange={handleSortChange}>
            <SelectTrigger className="w-[180px] h-10 rounded-xl border-border font-bold text-xs uppercase tracking-widest focus:ring-primary/20 bg-muted">
               <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-2xl">
              <SelectItem value="recent" className="font-bold text-xs uppercase tracking-widest py-3">Most Recent</SelectItem>
              <SelectItem value="salary_desc" className="font-bold text-xs uppercase tracking-widest py-3">Salary: High to Low</SelectItem>
              <SelectItem value="salary_asc" className="font-bold text-xs uppercase tracking-widest py-3">Salary: Low to High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid / List */}
      <div className="space-y-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-[2rem]" />
          ))
        ) : jobs.length === 0 ? (
          <EmptyState 
            icon={Search}
            title="No jobs match your filters"
            description="We couldn't find any positions matching your current search criteria. Try removing some filters or broaden your search."
            action={{
              label: "Clear All Filters",
              onClick: () => router.push("/jobs")
            }}
          />
        ) : (
          jobs.map((job: any) => <JobCard key={job.id} job={job} />)
        )}
      </div>

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} />
      )}
    </div>
  );
}

export default function JobsPage() {
  return (
    <div className="bg-background min-h-screen font-sans">
      <div className="container mx-auto px-4 md:px-8 pt-32 pb-10 max-w-[1400px]">
        {/* Page Hero Header */}
        <div className="mb-12 md:mb-20 space-y-4 max-w-2xl">
           <h1 className="text-5xl md:text-6xl font-black text-foreground tracking-tight leading-none">
             Find work that <span className="text-primary italic">fits</span> your life.
           </h1>
           <p className="text-xl text-muted-foreground font-medium leading-relaxed">
             Browse thousands of verified listings from top companies. Apply in seconds.
           </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-12 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block sticky top-24">
            <JobFilters />
          </aside>

          {/* Mobile Filter Trigger */}
          <div className="lg:hidden mb-8">
            <Sheet>
              <SheetTrigger render={
                <Button variant="outline" className="w-full h-14 rounded-2xl border-gray-100 shadow-sm font-black uppercase tracking-widest text-gray-900 gap-3">
                  <Filter className="h-5 w-5 text-primary" /> Filters
                </Button>
              } />
              <SheetContent side="left" className="w-full sm:max-w-md p-0 border-none">
                <div className="h-full bg-white flex flex-col">
                  <SheetHeader className="p-6 border-b border-gray-50">
                    <SheetTitle className="flex items-center gap-2">
                       <Briefcase className="h-5 w-5 text-primary" />
                       <span className="text-xl font-black uppercase tracking-widest">Filter Jobs</span>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto p-6 pb-24">
                     <JobFilters />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Results Area */}
          <Suspense fallback={<div className="space-y-6">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-[2rem]" />)}</div>}>
             <JobsList />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
