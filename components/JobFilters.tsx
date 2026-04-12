"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SalaryRangeSlider } from "@/components/SalaryRangeSlider";
import { useDebounce } from "@/hooks/use-debounce";
import { Search, MapPin, X } from "lucide-react";
import { cn } from "@/lib/utils";

const JOB_TYPES = [
  { id: "FULL_TIME", label: "Full-time" },
  { id: "PART_TIME", label: "Part-time" },
  { id: "CONTRACT", label: "Contract" },
  { id: "TEMPORARY", label: "Temporary" },
];

export function JobFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Keyword & Location (States for debouncing)
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  
  const debouncedKeyword = useDebounce(keyword, 300);
  const debouncedLocation = useDebounce(location, 300);

  // Types & Salary
  const selectedTypes = searchParams.getAll("type");
  const salaryRange: [number, number] = [
    parseInt(searchParams.get("salaryMin") || "0"),
    parseInt(searchParams.get("salaryMax") || "3000000"),
  ];

  const updateFilters = useCallback((updates: Record<string, string | string[] | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(updates).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        params.delete(key);
        value.forEach((v) => params.append(key, v));
      } else if (value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    // Reset to page 1 on filter change
    params.set("page", "1");
    router.push(`/jobs?${params.toString()}`, { scroll: false });
  }, [searchParams, router]);

  useEffect(() => {
    if (debouncedKeyword !== (searchParams.get("keyword") || "")) {
      updateFilters({ keyword: debouncedKeyword });
    }
  }, [debouncedKeyword, searchParams, updateFilters]);

  useEffect(() => {
    if (debouncedLocation !== (searchParams.get("location") || "")) {
      updateFilters({ location: debouncedLocation });
    }
  }, [debouncedLocation, searchParams, updateFilters]);

  const toggleType = (typeId: string) => {
    const newTypes = selectedTypes.includes(typeId)
      ? selectedTypes.filter((t) => t !== typeId)
      : [...selectedTypes, typeId];
    updateFilters({ type: newTypes });
  };

  const clearFilters = () => {
    setKeyword("");
    setLocation("");
    router.push("/jobs", { scroll: false });
  };

  const hasActiveFilters = searchParams.toString() !== "" && searchParams.toString() !== "page=1";

  return (
    <div className="space-y-10 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <h3 className="font-black text-xs uppercase tracking-widest text-gray-400">Filters</h3>
        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFilters}
            className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/70 hover:bg-transparent"
          >
            Clear All <X className="ml-1 h-3 w-3" />
          </Button>
        )}
      </div>

      <div className="space-y-8">
        {/* Search */}
        <div className="space-y-4">
          <Label className="text-sm font-black text-gray-900 uppercase tracking-widest">Search</Label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -track-y-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Job title, keywords..." 
              className="pl-12 h-14 rounded-2xl border-gray-100 focus-visible:ring-primary/20 bg-gray-50/50"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        {/* Location */}
        <div className="space-y-4">
          <Label className="text-sm font-black text-gray-900 uppercase tracking-widest">Location</Label>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -track-y-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="City, state, remote..." 
              className="pl-12 h-14 rounded-2xl border-gray-100 focus-visible:ring-primary/20 bg-gray-50/50"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        {/* Job Type */}
        <div className="space-y-6 pt-4 border-t border-gray-100">
          <Label className="text-sm font-black text-gray-900 uppercase tracking-widest">Job Type</Label>
          <div className="grid grid-cols-1 gap-4">
            {JOB_TYPES.map((type) => (
              <div key={type.id} className="flex items-center space-x-3 group cursor-pointer" onClick={() => toggleType(type.id)}>
                <Checkbox 
                  id={type.id} 
                  checked={selectedTypes.includes(type.id)}
                  className="rounded-lg h-5 w-5 border-gray-200 transition-colors data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <label
                  htmlFor={type.id}
                  className={cn(
                    "text-sm font-bold leading-none cursor-pointer transition-colors",
                    selectedTypes.includes(type.id) ? "text-primary" : "text-gray-500 group-hover:text-gray-900"
                  )}
                >
                  {type.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Salary Range */}
        <div className="pt-8 border-t border-gray-100 italic">
          <SalaryRangeSlider 
            defaultValue={salaryRange}
            onChange={(v) => updateFilters({ salaryMin: v[0].toString(), salaryMax: v[1].toString() })}
          />
        </div>
      </div>
    </div>
  );
}
