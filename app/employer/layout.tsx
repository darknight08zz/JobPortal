import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/DashboardShell";
import { Suspense } from "react";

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

  return <Suspense><DashboardShell user={user}>{children}</DashboardShell></Suspense>;
}
