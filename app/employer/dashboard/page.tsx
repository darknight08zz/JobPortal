import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import {
  Briefcase,
  Users,
  PlusCircle,
  Settings,
  BarChart3,
  TrendingUp,
  FileText,
  Clock,
  Download,
  Mail,
  CheckCircle2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { JobActionMenu } from "@/components/JobActionMenu";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Pagination } from "@/components/Pagination";
import { EmployerPipeline } from "@/components/EmployerPipeline";

export default async function EmployerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; jobId?: string; status?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "EMPLOYER") {
    redirect("/");
  }

  const resolvedSearchParams = await searchParams;
  const userId = (session.user as any).id;
  const currentPage = Number(resolvedSearchParams.page) || 1;
  const pageSize = 10;
  const skip = (currentPage - 1) * pageSize;

  const profile = await db.employerProfile.findUnique({
    where: { userId },
  });

  if (!profile) redirect("/employer/profile");

  const allJobListings = await db.jobListing.findMany({
    where: { employerId: profile.id },
    select: { id: true, title: true, isActive: true, postedAt: true, location: true, jobType: true, _count: { select: { applications: true } } },
    orderBy: { postedAt: "desc" },
  });

  const jobListingsForFilter = allJobListings.map(j => ({ id: j.id, title: j.title }));

  // Filtered and Paginated Applications
  const statusFilter = resolvedSearchParams.status;
  const jobIdFilter = resolvedSearchParams.jobId;

  const appsWhere: any = {
    jobListing: {
      employerId: profile.id,
    },
  };
  if (jobIdFilter) appsWhere.jobListingId = jobIdFilter;
  if (statusFilter) appsWhere.status = statusFilter;

  const [totalAppsCount] = await Promise.all([
    db.application.count({ where: appsWhere }),
  ]);

  const totalPages = Math.ceil(totalAppsCount / pageSize);

  const unreadNotifications = await db.notification.count({
    where: { userId, isRead: false }
  });

  const stats = [
    {
      title: "Active Listings",
      value: allJobListings.filter(j => j.isActive).length,
      icon: Briefcase,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Total Applications",
      value: totalAppsCount,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "New Today",
      value: await db.application.count({
        where: {
          jobListing: { employerId: profile.id },
          appliedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        }
      }),
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Unread Alerts",
      value: unreadNotifications,
      icon: Mail,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  const currentTab = resolvedSearchParams.tab || "overview";

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-gray-900 leading-none mb-2">Employer Console</h1>
          <p className="text-gray-500 font-medium font-sans">Building the future of {profile?.companyName || "your company"}.</p>
        </div>
        <Link href="/jobs/new">
          <Button className="rounded-xl font-black gap-2 h-12 shadow-lg shadow-primary/20">
            <PlusCircle className="h-4 w-4" />
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2 rounded-xl transition-colors", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
                <Badge variant="outline" className="text-[8px] font-black tracking-widest uppercase border-gray-100">Stats</Badge>
              </div>
              <div>
                <div className="text-3xl font-black text-gray-900">{stat.value}</div>
                <p className="text-sm font-bold text-gray-500 mt-1 uppercase tracking-wider">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue={currentTab} className="space-y-6">
        <TabsList className="bg-gray-100/50 p-1 rounded-xl w-full md:w-auto h-12">
          <TabsTrigger value="overview" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">Overview</TabsTrigger>
          <TabsTrigger value="jobs" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">My Jobs</TabsTrigger>
          <TabsTrigger value="applications" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">Applications</TabsTrigger>
          <TabsTrigger value="profile" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden p-0 bg-white">
              <CardHeader className="bg-gray-50/50 pb-6 border-b border-gray-100 px-8 pt-8 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-black">Recent Job Listings</CardTitle>
                  <CardDescription className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Your latest postings</CardDescription>
                </div>
                <Link href="/employer/dashboard?tab=jobs">
                  <Button variant="ghost" className="text-primary font-black text-xs hover:bg-primary/5">View All</Button>
                </Link>
              </CardHeader>
              <CardContent className="p-0">
                {!allJobListings.length ? (
                  <div className="p-20 text-center flex flex-col items-center gap-4">
                    <BarChart3 className="h-12 w-12 text-gray-200" />
                    <p className="font-bold text-gray-400">No jobs posted yet</p>
                    <Link href="/jobs/new">
                      <Button className="rounded-xl font-black shadow-lg shadow-primary/10">Post First Job</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {allJobListings.slice(0, 5).map((job) => (
                      <div key={job.id} className="p-6 hover:bg-gray-50/50 transition-colors flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black">
                            {job.title.charAt(0)}
                          </div>
                          <div>
                            <h4 className="font-black text-gray-900 leading-none group-hover:text-primary transition-colors font-sans">{job.title}</h4>
                            <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-widest">{job.location} • {job.jobType.replace("_", " ")}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-8">
                          <div className="text-center">
                            <p className="text-xl font-black text-gray-900 leading-none">{job._count.applications}</p>
                            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mt-1">Apps</p>
                          </div>
                          <Badge variant="outline" className={cn("font-black text-[10px] uppercase tracking-widest font-sans", job.isActive ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-500 border-gray-100")}>
                            {job.isActive ? "Active" : "Closed"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-8">
              <Card className="border-none shadow-sm rounded-2xl bg-white p-8 space-y-6">
                <h3 className="text-lg font-black text-gray-900 border-l-4 border-primary pl-4">Hiring Success</h3>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900 leading-none">
                        {await db.application.count({
                          where: {
                            jobListing: { employerId: profile.id },
                            status: "ACCEPTED"
                          }
                        })}
                      </p>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Offers Accepted</p>
                    </div>
                  </div>
                  <Separator className="bg-gray-200/50" />
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-2xl font-black text-gray-900 leading-none">
                        {await db.application.count({
                          where: {
                            jobListing: { employerId: profile.id },
                            status: { in: ["REVIEWED", "SHORTLISTED"] }
                          }
                        })}
                      </p>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Under Review</p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="border-none shadow-sm rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 text-white p-8">
                <h3 className="text-lg font-black leading-tight mb-2">Company Profile</h3>
                <p className="text-gray-300 text-sm font-bold mb-6">Keep your info up to date.</p>
                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{profile?.companySize || "Size not set"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{profile?.industry || "Industry not set"}</span>
                  </div>
                </div>
                <Link href="/employer/profile">
                  <Button className="w-full bg-white text-gray-900 hover:bg-gray-100 font-black rounded-xl h-12">Edit Profile</Button>
                </Link>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="jobs" className="animate-in fade-in slide-in-from-bottom-2">
          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-gray-100">
              <CardTitle className="text-2xl font-black">All Job Listings</CardTitle>
              <CardDescription className="font-bold text-gray-400 uppercase tracking-widest text-xs mt-1">Manage and track your postings</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                  <TableRow className="bg-gray-50/50 border-b border-gray-100">
                    <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 pl-4 md:pl-8">Job Title</TableHead>
                    <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4">Status</TableHead>
                    <TableHead className="hidden md:table-cell font-black text-gray-500 uppercase tracking-widest text-[10px] py-4">Posted Date</TableHead>
                    <TableHead className="hidden md:table-cell font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 text-center">Applications</TableHead>
                    <TableHead className="font-black text-gray-500 uppercase tracking-widest text-[10px] py-4 text-right pr-4 md:pr-8">Actions</TableHead>
                  </TableRow>
                <TableBody>
                  {allJobListings.map((job) => (
                    <TableRow key={job.id} className="group hover:bg-gray-50/20 transition-colors border-b border-gray-100/50 last:border-0">
                      <TableCell className="py-6 pl-4 md:pl-8">
                        <div>
                          <p className="font-black text-gray-900 font-sans">{job.title}</p>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">{job.location} • {job.jobType}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("font-black text-[10px] uppercase tracking-widest font-sans", job.isActive ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-500 border-gray-100")}>
                          {job.isActive ? "Active" : "Closed"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell font-bold text-gray-500 text-sm">
                        {new Date(job.postedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-center">
                        <Link href={`/employer/jobs/${job.id}/applications`}>
                          <Button variant="outline" className="h-10 px-4 rounded-xl font-black gap-2 border-gray-100 hover:bg-primary/5 hover:text-primary transition-all group/btn">
                            <Users className="h-4 w-4" />
                            <Badge className="bg-primary/10 text-primary group-hover/btn:bg-primary group-hover/btn:text-white transition-colors">
                              {job._count.applications}
                            </Badge>
                          </Button>
                        </Link>
                      </TableCell>
                      <TableCell className="text-right pr-4 md:pr-8">
                        <JobActionMenu jobId={job.id} jobTitle={job.title} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="animate-in fade-in slide-in-from-bottom-2">
          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <CardTitle className="text-2xl font-black">Incoming Applications</CardTitle>
                <CardDescription className="font-bold text-gray-400 uppercase tracking-widest text-xs mt-1">Review and manage candidates</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <EmployerPipeline jobListings={jobListingsForFilter} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-2">
          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white">
            <CardHeader className="p-8 border-b border-gray-100 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black">Company Identity</CardTitle>
                <CardDescription className="font-bold text-gray-400 uppercase tracking-widest text-xs mt-1">Manage your professional presence</CardDescription>
              </div>
              <Link href="/employer/profile">
                <Button className="rounded-xl font-black gap-2 h-11 shadow-lg shadow-black/5">
                  <Settings className="h-4 w-4" />
                  Edit Full Profile
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-l-2 border-primary pl-2">Company Overview</label>
                  <div className="p-6 rounded-2xl bg-gray-50 border border-gray-100">
                    <h4 className="text-xl font-black text-gray-900 mb-2 font-sans">{profile?.companyName}</h4>
                    <p className="text-gray-600 font-medium leading-relaxed font-sans">{profile?.description || "No description provided."}</p>
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-l-2 border-primary pl-2">Key Metadata</label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Industry</p>
                        <p className="font-bold text-gray-900">{profile?.industry || "Not set"}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Company Size</p>
                        <p className="font-bold text-gray-900">{profile?.companySize || "Not set"}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Location</p>
                        <p className="font-bold text-gray-900">{profile?.location || "Not set"}</p>
                      </div>
                      <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Website</p>
                        <p className="font-bold text-primary truncate max-w-[120px]">{profile?.companyWebsite || "Not set"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
