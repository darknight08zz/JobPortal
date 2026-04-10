import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { 
  Bell, 
  User, 
  ExternalLink,
  ChevronDown,
  Download,
  FileText,
  CheckCircle,
  CheckCircle2,
  Briefcase,
  MoreVertical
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
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Progress } from "@/components/ui/progress";

import { SeekerProfileQuickEdit } from "@/components/SeekerProfileQuickEdit";
import { SeekerApplicationsTable } from "@/components/SeekerApplicationsTable";

import { SeekerApplicationsFilter } from "@/components/SeekerApplicationsFilter";
import { DashboardPagination } from "@/components/DashboardPagination";

import { MarkAllAsReadButton } from "@/components/MarkAllAsReadButton";

export default async function SeekerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "JOB_SEEKER") {
    redirect("/");
  }

  const resolvedSearchParams = await searchParams;
  const userId = (session.user as any).id;
  const currentPage = Number(resolvedSearchParams.page) || 1;
  const pageSize = 10;
  const statusFilter = resolvedSearchParams.status;

  const profile = await db.jobSeekerProfile.findUnique({
    where: { userId },
    include: {
      applications: {
        include: {
          jobListing: {
            include: {
              employer: true,
            },
          },
        },
        orderBy: { appliedAt: "desc" },
      },
      user: true,
    },
  });

  const allApplications = profile?.applications || [];
  const filteredApps = statusFilter 
    ? allApplications.filter(a => a.status === statusFilter)
    : allApplications;

  const totalPages = Math.ceil(filteredApps.length / pageSize);
  const applicationsToDisplay = filteredApps.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const notifications = await db.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  const stats = [
    {
      title: "Total Applications",
      value: profile?.applications.length || 0,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Shortlisted",
      value: profile?.applications.filter(a => a.status === "SHORTLISTED").length || 0,
      icon: CheckCircle,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Interviews / Accepted",
      value: profile?.applications.filter(a => a.status === "ACCEPTED").length || 0,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Unread Notifications",
      value: unreadNotificationsCount,
      icon: Bell,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  const statusColors: any = {
    APPLIED: "bg-blue-100 text-blue-700 border-blue-200",
    REVIEWED: "bg-purple-100 text-purple-700 border-purple-200",
    SHORTLISTED: "bg-amber-100 text-amber-700 border-amber-200",
    REJECTED: "bg-rose-100 text-rose-700 border-rose-200",
    ACCEPTED: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

  // Completion calculation
  const calculateCompletion = () => {
    if (!profile) return 0;
    const fields = [profile.phone, profile.location, profile.bio, profile.resumeUrl];
    const filled = fields.filter(f => !!f).length;
    const skillsWeight = profile.skills.length > 0 ? 1 : 0;
    return Math.round(((filled + skillsWeight) / 5) * 100);
  };

  const completionPercent = calculateCompletion();
  const currentTab = resolvedSearchParams.tab || "overview";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-gray-900 leading-none mb-2">Welcome Back, {session.user?.name}</h1>
        <p className="text-gray-500 font-medium">Manage your applications and professional identity.</p>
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
                 <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Live</span>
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
          <TabsTrigger value="applications" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">My Applications</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6 flex items-center gap-2">
            Notifications
            {unreadNotificationsCount > 0 && (
              <span className="bg-rose-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-pulse">
                {unreadNotificationsCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="profile" className="rounded-lg font-bold data-[state=active]:shadow-sm px-6">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 border-none shadow-sm rounded-2xl overflow-hidden p-0">
                <CardHeader className="bg-gray-50/50 pb-6 border-b border-gray-100 px-8 pt-8">
                  <CardTitle className="text-xl font-black">Recent Activity</CardTitle>
                  <CardDescription className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Your latest interactions</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                   {!profile?.applications.length ? (
                     <div className="p-20 text-center flex flex-col items-center gap-4">
                        <Briefcase className="h-12 w-12 text-gray-200" />
                        <p className="font-bold text-gray-400">No recent applications</p>
                        <Link href="/jobs">
                           <Button className="rounded-xl font-black shadow-lg shadow-primary/10">Browse Jobs</Button>
                        </Link>
                     </div>
                   ) : (
                     <div className="divide-y divide-gray-100">
                        {profile.applications.slice(0, 5).map((app) => (
                           <div key={app.id} className="p-6 hover:bg-gray-50/50 transition-colors flex items-center justify-between group">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black">
                                    {app.jobListing.title.charAt(0)}
                                 </div>
                                 <div>
                                    <h4 className="font-black text-gray-900 leading-none group-hover:text-primary transition-colors">{app.jobListing.title}</h4>
                                    <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-widest">{app.jobListing.employer.companyName}</p>
                                 </div>
                              </div>
                              <div className="flex items-center gap-4">
                                 <Badge variant="outline" className={cn("font-black text-[10px] uppercase tracking-widest", statusColors[app.status])}>
                                    {app.status}
                                 </Badge>
                                 <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                                    {formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true })}
                                 </span>
                              </div>
                           </div>
                        ))}
                     </div>
                   )}
                </CardContent>
              </Card>

              <div className="space-y-8">
                <Card className="border-none shadow-sm rounded-2xl bg-primary text-white overflow-hidden p-8 flex flex-col justify-between">
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-xl font-black leading-tight">Profile Completion</h3>
                        <p className="text-primary-foreground/70 text-sm font-bold opacity-80">Better profiles get better jobs.</p>
                      </div>
                      <div className="space-y-3">
                         <div className="flex justify-between text-xs font-black uppercase tracking-widest">
                            <span>Progress</span>
                            <span>{completionPercent}%</span>
                         </div>
                         <Progress value={completionPercent} className="h-2 bg-white/20" />
                      </div>
                   </div>
                   <Link href="/job-seeker/profile" className="mt-8">
                      <Button className="w-full bg-white text-primary hover:bg-white/90 font-black rounded-xl h-12 shadow-xl shadow-black/small">
                        Complete Profile
                      </Button>
                   </Link>
                </Card>

                <Card className="border-none shadow-sm rounded-2xl p-8 space-y-6 bg-white">
                   <h3 className="text-lg font-black text-gray-900 px-1 border-l-4 border-primary">Job Alerts</h3>
                   <div className="space-y-4">
                      {["Product Design", "React Dev", "New York", "Remote"].map((alert) => (
                        <div key={alert} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100/50">
                           <span className="text-sm font-bold text-gray-700">{alert}</span>
                           <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-gray-200">
                             <MoreVertical className="h-3 w-3 text-gray-400" />
                           </Button>
                        </div>
                      ))}
                   </div>
                </Card>
              </div>
           </div>
        </TabsContent>

        <TabsContent value="applications" className="animate-in fade-in slide-in-from-bottom-2">
           <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
             <CardHeader className="p-8 border-b border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <CardTitle className="text-2xl font-black">All Applications</CardTitle>
                  <CardDescription className="font-bold text-gray-400 uppercase tracking-widest text-xs mt-1">Manage your job history</CardDescription>
                </div>
                <div className="flex gap-4 items-center">
                   <SeekerApplicationsFilter />
                   <Button variant="outline" className="rounded-xl font-bold h-10 border-gray-100">Export</Button>
                </div>
             </CardHeader>
             <CardContent className="p-0">
               <SeekerApplicationsTable applications={applicationsToDisplay} />
               <div className="p-8 border-t border-gray-100">
                  <DashboardPagination totalPages={totalPages} />
               </div>
             </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="notifications" className="animate-in fade-in slide-in-from-bottom-2">
           <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="p-8 border-b border-gray-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-black">Notifications</CardTitle>
                  <CardDescription className="font-bold text-gray-400 uppercase tracking-widest text-xs mt-1">Updates on your applications</CardDescription>
                </div>
                <MarkAllAsReadButton />
              </CardHeader>
              <CardContent className="p-0 divide-y divide-gray-100">
                {!notifications.length ? (
                   <div className="p-20 text-center font-bold text-gray-300 uppercase tracking-widest text-sm">Quiet for now...</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={cn(
                      "p-8 transition-colors flex items-start justify-between gap-6",
                      n.isRead ? "bg-white opacity-80" : "bg-primary/[0.02] border-l-4 border-l-primary"
                    )}>
                       <div className="flex gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                            n.isRead ? "bg-gray-100" : "bg-white border border-primary/10"
                          )}>
                             <Bell className={cn("h-5 w-5", n.isRead ? "text-gray-400" : "text-primary")} />
                          </div>
                          <div className="space-y-1">
                             <p className={cn("font-black text-lg leading-tight", n.isRead ? "text-gray-500" : "text-gray-900")}>{n.title}</p>
                             <p className="text-gray-600 font-medium leading-relaxed">{n.message}</p>
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pt-2">
                                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                             </p>
                          </div>
                       </div>
                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                          <ChevronDown className="h-4 w-4 text-gray-300" />
                       </Button>
                    </div>
                  ))
                )}
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="profile" className="animate-in fade-in slide-in-from-bottom-2">
           <SeekerProfileQuickEdit profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper for conditional classes
function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
