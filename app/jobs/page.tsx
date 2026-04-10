"use client";

import { useState, useEffect, useCallback, useTransition, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  MapPin,
  DollarSign,
  Search,
  Clock,
  Filter,
  ChevronRight,
  X,
  ChevronLeft,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import ApplyButton from "@/components/ApplyButton";
import { useSession } from "next-auth/react";

const JOB_TYPES = [
  { id: "FULL_TIME", label: "Full-time" },
  { id: "PART_TIME", label: "Part-time" },
  { id: "CONTRACT", label: "Contract" },
  { id: "TEMPORARY", label: "Temporary" },
];

function JobsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { data: session } = useSession();
  const userRole = session?.user ? (session.user as any).role : null;

  // State initialized from URL
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [locationFilter, setLocationFilter] = useState(searchParams.get("location") || "");
  const [selectedTypes, setSelectedTypes] = useState<string[]>(searchParams.getAll("type") || []);
  const [minSalary, setMinSalary] = useState(searchParams.get("salaryMin") || "");
  const [maxSalary, setMaxSalary] = useState(searchParams.get("salaryMax") || "");
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));

  const [jobs, setJobs] = useState<any[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Debounced values for API calls and URL sync
  const debouncedKeyword = useDebounce(keyword, 300);
  const debouncedLocation = useDebounce(locationFilter, 300);
  const debouncedMinSalary = useDebounce(minSalary, 500);
  const debouncedMaxSalary = useDebounce(maxSalary, 500);

  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedKeyword) params.append("keyword", debouncedKeyword);
      if (debouncedLocation) params.append("location", debouncedLocation);
      selectedTypes.forEach((t) => params.append("type", t));
      if (debouncedMinSalary) params.append("salaryMin", debouncedMinSalary);
      if (debouncedMaxSalary) params.append("salaryMax", debouncedMaxSalary);
      params.append("page", page.toString());

      const response = await fetch(`/api/jobs?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setJobs(data.jobs);
      setTotalJobs(data.total);
      setTotalPages(data.pages);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedKeyword, debouncedLocation, selectedTypes, debouncedMinSalary, debouncedMaxSalary, page]);

  // Sync URL with state
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedKeyword) params.append("keyword", debouncedKeyword);
    if (debouncedLocation) params.append("location", debouncedLocation);
    selectedTypes.forEach((t) => params.append("type", t));
    if (debouncedMinSalary) params.append("salaryMin", debouncedMinSalary);
    if (debouncedMaxSalary) params.append("salaryMax", debouncedMaxSalary);
    if (page > 1) params.append("page", page.toString());

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  }, [debouncedKeyword, debouncedLocation, selectedTypes, debouncedMinSalary, debouncedMaxSalary, page, pathname, router]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const toggleType = (typeId: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId) ? prev.filter((t) => t !== typeId) : [...prev, typeId]
    );
    setPage(1); // Reset to page 1 on filter change
  };

  const clearFilters = () => {
    setKeyword("");
    setLocationFilter("");
    setSelectedTypes([]);
    setMinSalary("");
    setMaxSalary("");
    setPage(1);
  };

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto font-sans max-w-7xl">
      <div className="flex flex-col gap-10">
        {/* Header & Main Search Section */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tight text-gray-900">Find your dream job</h1>
            <p className="text-muted-foreground text-xl font-medium">
              Over {totalJobs > 0 ? totalJobs : "thousands of"} active listings from top companies worldwide.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-2 rounded-2xl border shadow-xl shadow-gray-100 ring-1 ring-gray-200/50">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input 
                placeholder="Job title, keywords, or company..." 
                className="pl-12 h-14 bg-transparent border-none shadow-none text-lg focus-visible:ring-0"
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
              />
            </div>
            <div className="flex items-center gap-2 pr-2">
              <div className="h-8 w-[1px] bg-gray-200 hidden md:block mr-2" />
              <div className="relative flex-1">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input 
                  placeholder="City or remote..." 
                  className="pl-12 h-14 bg-transparent border-none shadow-none text-lg focus-visible:ring-0"
                  value={locationFilter}
                  onChange={(e) => { setLocationFilter(e.target.value); setPage(1); }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-3 space-y-8 h-fit sticky top-24">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2 font-black text-xl">
                <Filter className="h-5 w-5 text-primary" />
                Filters
              </div>
              {(keyword || locationFilter || selectedTypes.length > 0 || minSalary || maxSalary) && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearFilters}
                  className="h-8 text-xs font-bold text-primary hover:bg-primary/5"
                >
                  <X className="h-3 w-3 mr-1" />
                  Clear All
                </Button>
              )}
            </div>

            {/* Job Type Filter */}
            <div className="space-y-4">
              <Label className="text-sm font-black uppercase tracking-widest text-gray-500">Job Type</Label>
              <div className="space-y-3">
                {JOB_TYPES.map((type) => (
                  <div key={type.id} className="flex items-center space-x-3 group cursor-pointer" onClick={() => toggleType(type.id)}>
                    <Checkbox 
                      id={type.id} 
                      checked={selectedTypes.includes(type.id)}
                      onCheckedChange={() => toggleType(type.id)}
                      className="rounded-md h-5 w-5 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                    />
                    <label
                      htmlFor={type.id}
                      className="text-sm font-bold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer group-hover:text-primary transition-colors"
                    >
                      {type.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Salary Range Filter */}
            <div className="space-y-4 pt-4 border-t">
              <Label className="text-sm font-black uppercase tracking-widest text-gray-500">Salary Range (Monthly)</Label>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-gray-400">Min</span>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <Input 
                      type="number" 
                      placeholder="Min" 
                      className="pl-8 h-10 border-gray-200 rounded-lg text-sm font-bold"
                      value={minSalary}
                      onChange={(e) => { setMinSalary(e.target.value); setPage(1); }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase text-gray-400">Max</span>
                  <div className="relative">
                    <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <Input 
                      type="number" 
                      placeholder="Max" 
                      className="pl-8 h-10 border-gray-200 rounded-lg text-sm font-bold"
                      value={maxSalary}
                      onChange={(e) => { setMaxSalary(e.target.value); setPage(1); }}
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
              <p className="text-xs text-primary/80 font-bold leading-relaxed italic">
                Pro Tip: Filter by salary range to find roles that match your expectations.
              </p>
            </div>
          </aside>

          {/* Job Listings Area */}
          <main className="lg:col-span-9 space-y-6">
            <div className="flex justify-between items-center bg-gray-50/50 p-4 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-600 font-bold">
                {isLoading ? (
                  "Updating jobs..."
                ) : (
                  <>
                    Showing <span className="text-primary font-black">{(page - 1) * 10 + 1}-{Math.min(page * 10, totalJobs)}</span> of <span className="text-primary font-black">{totalJobs}</span> matching roles
                  </>
                )}
              </p>
              <div className="flex items-center gap-1">
                 <span className="text-xs font-bold text-gray-400 uppercase tracking-tighter mr-2">Sort by</span>
                 <Badge variant="outline" className="rounded-md font-bold text-[10px] uppercase border-gray-200 py-1">Newest First</Badge>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-[200px] w-full rounded-2xl" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-dashed border-gray-200 transition-all hover:border-primary/20">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <Search className="h-10 w-10 text-gray-200" />
                </div>
                <h3 className="text-2xl font-black mb-2 text-gray-900">No matching jobs found</h3>
                <p className="text-gray-500 font-medium mb-8 max-w-xs text-center">
                  Try broadening your search criteria or clearing your filters to see more results.
                </p>
                <Button size="lg" className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20" onClick={clearFilters}>
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6">
                  {jobs.map((job) => (
                    <Card key={job.id} className="group overflow-hidden transition-all hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 border-gray-200/60 rounded-2xl">
                      <CardHeader className="flex flex-row items-start justify-between space-y-0 p-8">
                        <div className="flex gap-6 items-start">
                          <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center text-primary font-black text-2xl border border-gray-100 shadow-inner group-hover:scale-110 transition-transform">
                            {job.employer.companyName.charAt(0)}
                          </div>
                          <div className="space-y-1">
                            <CardTitle className="text-2xl font-black group-hover:text-primary transition-colors">
                              {job.title}
                            </CardTitle>
                            <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2">
                              <span className="font-black text-gray-900 text-base">{job.employer.companyName}</span>
                              <span className="h-1 w-1 rounded-full bg-gray-300 hidden sm:block" />
                              <span className="flex items-center gap-1.5 font-bold text-gray-500"><MapPin className="h-4 w-4 text-primary/60" /> {job.location}</span>
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <Badge variant="secondary" className="capitalize font-black px-4 py-1.5 rounded-full bg-primary/5 text-primary border-none text-xs">
                            {job.jobType.replace("_", " ").toLowerCase()}
                          </Badge>
                          {job.applications && job.applications.length > 0 && (
                            <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-100 font-black text-[10px] uppercase tracking-wider rounded-md">
                              Applied
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="px-8 pb-4">
                        <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed font-medium">
                          {job.description}
                        </p>
                      </CardContent>
                      <CardFooter className="px-8 py-6 bg-gray-50/30 flex flex-wrap justify-between items-center border-t border-gray-100 transition-colors group-hover:bg-gray-50/80">
                        <div className="flex flex-wrap gap-6 text-xs font-black">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-gray-100 shadow-sm">
                            <DollarSign className="h-3.5 w-3.5 text-emerald-500" /> 
                            <span className="text-gray-900">
                              {job.salaryMin ? `${(job.salaryMin / 1000).toFixed(0)}k` : "N/A"} - {job.salaryMax ? `${(job.salaryMax / 1000).toFixed(0)}k` : "N/A"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400">
                            <Clock className="h-3.5 w-3.5" /> 
                            <span className="uppercase tracking-widest text-[10px]">Posted {formatDistanceToNow(new Date(job.postedAt), { addSuffix: true })}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Link href={`/jobs/${job.id}`}>
                            <Button variant="ghost" className="group/btn gap-2 font-black text-gray-500 hover:bg-gray-100 rounded-xl h-11 px-6 transition-all">
                              Details
                            </Button>
                          </Link>
                          <div className="w-40">
                             <ApplyButton 
                               jobId={job.id} 
                               userRole={userRole} 
                               hasAppliedInitial={job.applications && job.applications.length > 0} 
                             />
                          </div>
                        </div>
                      </CardFooter>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 pt-10 pb-20">
                    <Button 
                      variant="outline" 
                      onClick={() => setPage(page - 1)} 
                      disabled={page === 1 || isLoading}
                      className="rounded-xl font-bold h-11 px-6 gap-2"
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </Button>
                    <div className="flex items-center gap-2">
                       {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                          const isCurrent = p === page;
                          // Show only some page numbers if many
                          if (totalPages > 5 && Math.abs(p - page) > 2 && p !== 1 && p !== totalPages) return null;
                          return (
                            <Button 
                              key={p} 
                              variant={isCurrent ? "default" : "ghost"}
                              onClick={() => setPage(p)}
                              className={cn(
                                "h-11 w-11 rounded-xl font-black p-0",
                                !isCurrent && "text-gray-500"
                              )}
                            >
                              {p}
                            </Button>
                          );
                       })}
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => setPage(page + 1)} 
                      disabled={page === totalPages || isLoading}
                      className="rounded-xl font-bold h-11 px-6 gap-2"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="container py-10 mx-auto font-sans"><div className="text-center text-gray-400 py-24 font-bold">Loading jobs...</div></div>}>
      <JobsContent />
    </Suspense>
  );
}
