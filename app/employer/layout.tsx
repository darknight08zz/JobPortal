import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { Suspense } from "react";

import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Bell, 
  User,
  Building 
} from "lucide-react";

export default async function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "EMPLOYER") {
    redirect("/login?callbackUrl=/employer/dashboard");
  }

  const user = {
    name: session.user?.name,
    email: session.user?.email,
    image: session.user?.image,
    role: (session.user as any).role,
  };

  const employerNavItems = [
    { title: "Overview", icon: LayoutDashboard, url: "/employer/dashboard" },
    { title: "My Jobs", icon: Briefcase, url: "/employer/dashboard?tab=jobs" },
    { title: "Applications", icon: FileText, url: "/employer/dashboard?tab=applications" },
    { title: "Notifications", icon: Bell, url: "/employer/dashboard?tab=notifications" },
    { title: "Company Profile", icon: Building, url: "/employer/profile" },
  ];

  return <Suspense><DashboardShell user={user} navItems={employerNavItems}>{children}</DashboardShell></Suspense>;
}
