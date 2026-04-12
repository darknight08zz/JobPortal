"use client";

export const dynamic = "force-dynamic";


import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { signIn, useSession } from "next-auth/react";
import { loginSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2, Briefcase, LayoutGrid, Zap, ShieldCheck, Globe } from "lucide-react";
import { RoleSelectionModal } from "@/components/RoleSelectionModal";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isSettingRole, setIsSettingRole] = useState(false);

  // Check if we need to show role modal after Google login
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const user = session.user as any;
      // If user came from Google and hasn't set up a profile yet
      // We'll check this via a custom flag in the session or by hitting an API
      // For this implementation, we'll check if they are already on the dashboard or if they have a role
      // But since Google users get a default role, we'll check if they have a profile explicitly
      // Actually, I'll rely on the redirect logic to a "Setup" page if I have time, 
      // but for now let's handle it here if it's a fresh Google login.
    }
  }, [status, session]);

  const form = useForm<z.input<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  async function onSubmit(values: z.input<typeof loginSchema>) {
    setIsLoading(true);
    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid email or password");
        return;
      }

      toast.success("Welcome back!");
      router.refresh();
      // Role-based redirect is handled by middleware but we'll push to callback
      router.push(callbackUrl);
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const onError = (errors: any) => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      form.setFocus(firstError as any);
    }
  };


  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: "/auth/callback" }); // Use a bridge page
    } catch (error) {
      toast.error("Failed to sign in with Google");
      setIsGoogleLoading(false);
    }
  };

  const handleRoleSelect = async (role: "EMPLOYER" | "JOB_SEEKER") => {
    setIsSettingRole(true);
    try {
      const res = await fetch("/api/auth/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) throw new Error("Failed to set role");

      toast.success("Profile initialized!");
      setShowRoleModal(false);
      router.push(role === "EMPLOYER" ? "/employer/dashboard" : "/job-seeker/dashboard");
    } catch (error) {
      toast.error("Error setting role. Please try again.");
    } finally {
      setIsSettingRole(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background font-sans overflow-hidden">
      {/* Branding Side */}
      <div className="hidden lg:flex w-1/2 relative bg-slate-900 items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80')] bg-cover bg-center opacity-40 grayscale" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
        
        <div className="relative z-10 p-12 text-white max-w-xl">
          <Link href="/" className="flex items-center gap-2 mb-12 group">
            <div className="bg-primary p-2 rounded-xl transition-transform group-hover:scale-110">
              <Briefcase className="h-8 w-8 text-white" />
            </div>
            <span className="text-3xl font-extrabold tracking-tighter">JobPortal</span>
          </Link>
          
          <h2 className="text-6xl font-black italic tracking-tight leading-[1.1] mb-8">
            Your bridge to <br/>
            <span className="text-primary not-italic">Better Opportunities.</span>
          </h2>
          
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <div className="bg-primary/20 p-3 rounded-xl text-primary"><Zap className="h-6 w-6" /></div>
              <p className="font-medium text-lg">One-click application process</p>
            </div>
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400"><ShieldCheck className="h-6 w-6" /></div>
              <p className="font-medium text-lg">Verified employers & listings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-muted/20">
        <div className="w-full max-w-sm space-y-8 p-10 bg-card rounded-2xl border border-border shadow-lg">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-foreground">Sign in</h1>
            <p className="text-muted-foreground font-medium">New here? <Link href="/register" className="text-primary hover:underline underline-offset-4">Create an account</Link></p>
          </div>

          <Button
            variant="outline"
            className="w-full h-14 relative text-base font-bold rounded-xl border-gray-200 shadow-sm transition-all hover:bg-gray-50"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || isLoading}
          >
            {isGoogleLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Globe className="mr-2 h-5 w-5 text-blue-500" />
            )}
            Continue with Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest text-gray-400">
              <span className="bg-muted/10 px-4">Or use email</span>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-foreground/80">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="john@example.com" type="email" className="h-12 rounded-xl border-gray-200 focus:ring-primary/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <div className="flex items-center justify-between font-bold text-foreground/80">
                        <FormLabel>Password</FormLabel>
                        <Link href="/forgot-password" className="text-sm text-primary hover:underline">Forgot?</Link>
                      </div>
                      <FormControl>
                        <PasswordInput placeholder="Enter your password" className="h-12 rounded-xl border-gray-200 focus:ring-primary/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="rememberMe"
                render={({ field }: { field: any }) => (
                  <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox 
                        id="remember" 
                        className="rounded-md border-gray-300 data-[state=checked]:bg-primary"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel
                      htmlFor="remember"
                      className="text-sm font-bold text-gray-600 leading-none cursor-pointer"
                    >
                      Remember me
                    </FormLabel>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full h-14 text-lg font-bold rounded-xl shadow-[0_10px_20px_-5px_rgba(var(--primary),0.3)] transition-all hover:scale-[1.01] active:scale-95" disabled={isLoading || isGoogleLoading}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>

      <RoleSelectionModal 
        isOpen={showRoleModal} 
        onSelect={handleRoleSelect} 
        isLoading={isSettingRole} 
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
