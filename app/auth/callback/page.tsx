"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { RoleSelectionModal } from "@/components/RoleSelectionModal";
import { toast } from "sonner";
import { Loader2, Briefcase } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingRole, setIsSettingRole] = useState(false);

  useEffect(() => {
    async function checkProfile() {
      if (status === "unauthenticated") {
        router.push("/login");
        return;
      }

      if (status === "authenticated" && session?.user) {
        try {
          const res = await fetch("/api/auth/profile-check");
          const data = await res.json();

          if (data.hasProfile) {
            // Already set up, redirect to appropriate dashboard
            router.push(data.role === "EMPLOYER" ? "/employer/dashboard" : "/job-seeker/dashboard");
          } else {
            // New user, show role modal
            setShowModal(true);
            setIsLoading(false);
          }
        } catch (error) {
          toast.error("Failed to sync profile");
          router.push("/");
        }
      }
    }

    checkProfile();
  }, [status, session, router]);

  const handleRoleSelect = async (role: "EMPLOYER" | "JOB_SEEKER") => {
    setIsSettingRole(true);
    try {
      const res = await fetch("/api/auth/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) throw new Error("Failed to set role");

      toast.success("Profile fully initialized!");
      router.push(role === "EMPLOYER" ? "/employer/dashboard" : "/job-seeker/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Error setting role. Please try again.");
      setIsSettingRole(false);
    }
  };

  if (isLoading && !showModal) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 font-sans">
        <div className="bg-white p-12 rounded-3xl shadow-xl flex flex-col items-center space-y-6">
          <div className="bg-primary p-4 rounded-2xl animate-bounce">
            <Briefcase className="h-10 w-10 text-white" />
          </div>
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-black tracking-tight">Syncing your account</h1>
            <p className="text-gray-500 font-medium flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying profile certificates...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <RoleSelectionModal 
        isOpen={showModal} 
        onSelect={handleRoleSelect} 
        isLoading={isSettingRole} 
      />
    </div>
  );
}
