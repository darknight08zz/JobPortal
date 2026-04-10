"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  MoreHorizontal, 
  Search, 
  MapPin, 
  Clock, 
  Users, 
  Edit, 
  Eye, 
  Trash2, 
  Power,
  Filter,
  Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function EmployerJobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  async function fetchJobs() {
    setIsLoading(true);
    try {
      const resp = await fetch(`/api/jobs?ownJobs=true&status=${filter}`);
      if (!resp.ok) throw new Error("Failed to fetch jobs");
      const data = await resp.json();
      setJobs(data);
    } catch (error) {
      toast.error("Failed to load your listings");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
  }, [filter]);

  async function toggleStatus(jobId: string, currentStatus: boolean) {
    try {
      const resp = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (!resp.ok) throw new Error("Update failed");
      
      toast.success(currentStatus ? "Job listing closed" : "Job listing activated");
      fetchJobs();
    } catch (error) {
      toast.error("Failed to update status");
    }
  }

  async function deleteJob(jobId: string) {
    try {
      const resp = await fetch(`/api/jobs/${jobId}`, {
        method: "DELETE",
      });

      if (!resp.ok) throw new Error("Delete failed");
      
      toast.success("Job listing deleted successfully");
      fetchJobs();
    } catch (error) {
      toast.error("Failed to delete job");
    }
  }

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-7xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 font-sans">Job Management</h1>
          <p className="text-gray-500 font-medium">Track and manage your active listings and candidate pipelines.</p>
        </div>
        <Link href="/employer/jobs/create">
          <Button className="gap-2 rounded-xl h-12 shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95">
            <Plus className="h-5 w-5" />
            Post New Job
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="md:col-span-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search listings by title or location..." 
            className="pl-10 h-12 rounded-xl bg-white shadow-sm border-gray-100"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
           <Button 
            variant={filter === "all" ? "default" : "outline"} 
            className="flex-1 rounded-xl h-12"
            onClick={() => setFilter("all")}
           >
             All
           </Button>
           <Button 
            variant={filter === "active" ? "default" : "outline"} 
            className="flex-1 rounded-xl h-12"
            onClick={() => setFilter("active")}
           >
             Active
           </Button>
           <Button 
            variant={filter === "closed" ? "default" : "outline"} 
            className="flex-1 rounded-xl h-12"
            onClick={() => setFilter("closed")}
           >
             Closed
           </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1,2,3].map(i => (
            <div key={i} className="h-24 w-full bg-muted rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden py-20">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
              <Briefcase className="h-10 w-10 text-primary/40" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">No Listings Found</h3>
            <p className="text-gray-500 max-w-md mb-8">
              {searchQuery ? "We couldn't find any jobs matching your search." : "Start by creating your first job listing to find great talent."}
            </p>
            {!searchQuery && (
              <Link href="/employer/jobs/create">
                <Button className="rounded-xl h-12 px-8 shadow-lg shadow-primary/20">
                  Post Your First Job
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-muted/30">
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500">Job Title</th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500">Target Location</th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500">Status</th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500">Applicants</th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500">Date Posted</th>
                  <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-muted/10 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900 leading-tight group-hover:text-primary transition-colors">
                          {job.title}
                        </span>
                        <span className="text-[10px] uppercase font-black tracking-tighter text-gray-400 mt-1">
                          {job.jobType.replace("_", " ")}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1.5 text-sm text-gray-500 font-medium">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <Badge 
                        className={cn(
                          "rounded-md shadow-sm border-none px-2 py-0.5 text-[10px] font-black uppercase tracking-widest",
                          job.isActive ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-gray-100 text-gray-500 hover:bg-gray-100"
                        )}
                      >
                        {job.isActive ? "Active" : "Closed"}
                      </Badge>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                         <div className="h-8 w-8 rounded-full bg-primary/5 flex items-center justify-center">
                            <Users className="h-4 w-4 text-primary" />
                         </div>
                         <span className="text-sm font-black text-gray-700">{job._count?.applications || 0}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-400 font-medium">
                      {format(new Date(job.postedAt), "MMM d, yyyy")}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/employer/jobs/${job.id}`}>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg hover:bg-primary/5 hover:text-primary">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <DropdownMenu>
                          <DropdownMenuTrigger 
                            render={
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          } />
                          <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
                             <DropdownMenuGroup>
                               <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground tracking-widest px-2 py-1.5">Manage Listing</DropdownMenuLabel>
                             </DropdownMenuGroup>
                             <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => router.push(`/employer/jobs/${job.id}/edit`)}>
                               <Edit className="h-4 w-4" /> Edit Details
                             </DropdownMenuItem>
                             <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => toggleStatus(job.id, job.isActive)}>
                               <Power className="h-4 w-4" /> {job.isActive ? "Deactivate" : "Activate"}
                             </DropdownMenuItem>
                             <DropdownMenuSeparator />
                             <AlertDialog>
                                <AlertDialogTrigger 
                                  nativeButton={false}
                                  render={
                                  <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-lg cursor-pointer transition-colors w-full">
                                    <Trash2 className="h-4 w-4" /> Delete Permanently
                                  </div>
                                } />
                                <AlertDialogContent className="rounded-2xl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-2xl font-black italic tracking-tight">Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription className="text-gray-500 font-medium leading-relaxed">
                                      This will close the listing and remove it from public view. Applications will be archived.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="gap-2 mt-4">
                                    <AlertDialogCancel className="rounded-xl h-11 border-gray-100 font-bold">Cancel</AlertDialogCancel>
                                    <AlertDialogAction 
                                      className="rounded-xl h-11 bg-destructive hover:bg-destructive/90 font-bold"
                                      onClick={() => deleteJob(job.id)}
                                    >
                                      Delete Listing
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                             </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
