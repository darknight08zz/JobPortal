import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { Suspense } from "react";

import { 
  LayoutDashboard, 
  FileText, 
  Search, 
  Bell, 
  User 
} from "lucide-react";

export default async function JobSeekerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "JOB_SEEKER") {
    redirect("/login?callbackUrl=/job-seeker/dashboard");
  }

  const user = {
    name: session.user?.name,
    email: session.user?.email,
    image: session.user?.image,
    role: (session.user as any).role,
  };

  const seekerNavItems = [
    { title: "Overview", icon: LayoutDashboard, url: "/job-seeker/dashboard" },
    { title: "My Applications", icon: FileText, url: "/job-seeker/dashboard?tab=applications" },
    { title: "Browse Jobs", icon: Search, url: "/jobs" },
    { title: "Notifications", icon: Bell, url: "/job-seeker/dashboard?tab=notifications" },
    { title: "Profile", icon: User, url: "/job-seeker/profile" },
  ];

  return <Suspense><DashboardShell user={user} navItems={seekerNavItems}>{children}</DashboardShell></Suspense>;
}
