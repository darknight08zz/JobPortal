"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { registerSchema } from "@/lib/validations";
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { toast } from "sonner";
import { Briefcase, User, Loader2, Rocket, ShieldCheck, Globe } from "lucide-react";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "JOB_SEEKER",
    },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      toast.success("Account created! Signing you in...");
      
      // Auto Sign-in
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        router.push("/login");
        return;
      }

      router.push(values.role === "EMPLOYER" ? "/employer/dashboard" : "/job-seeker/dashboard");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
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


  return (
    <div className="flex min-h-screen bg-background font-sans overflow-hidden">
      {/* Branding Side (Visible on Desktop) */}
      <div className="hidden lg:flex w-1/2 relative bg-primary items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-blue-600 opacity-90" />
        {/* Abstract shapes */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
        
        <div className="relative z-10 p-12 text-white max-w-xl">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-white p-2 rounded-xl">
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
            <span className="text-3xl font-extrabold tracking-tighter">JobPortal</span>
          </div>
          
          <h2 className="text-5xl font-bold leading-tight mb-6">
            Find your next <span className="text-blue-200 underline decoration-blue-400/30 underline-offset-8">great adventure</span> with us.
          </h2>
          <p className="text-xl text-blue-100 mb-10 leading-relaxed">
            Thousands of world-class companies are looking for talent like yours. Join our elite community today.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-3 rounded-lg"><Rocket className="h-6 w-6" /></div>
              <div>
                <h4 className="font-bold">Fast Hiring</h4>
                <p className="text-sm text-blue-100/70">Apply and get hired in days, not weeks.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-white/10 p-3 rounded-lg"><ShieldCheck className="h-6 w-6" /></div>
              <div>
                <h4 className="font-bold">Verified Jobs</h4>
                <p className="text-sm text-blue-100/70">Every listing is manually reviewed for safety.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-muted/30">
        <div className="w-full max-w-md space-y-8 bg-card p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-border">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Create account</h1>
            <p className="text-muted-foreground">Already have an account? <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link></p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-5">
              <FormField
                control={form.control}
                name="role"
                render={({ field }: { field: any }) => (
                  <FormItem className="flex flex-col items-center">
                    <Tabs
                      value={field.value}
                      className="w-full"
                      onValueChange={field.onChange}
                    >
                      <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 p-1 bg-muted rounded-xl h-auto sm:h-12">
                        <TabsTrigger value="JOB_SEEKER" className="flex items-center gap-2 rounded-lg data-[state=active]:shadow-sm">
                          <User className="h-4 w-4" />
                          Job Seeker
                        </TabsTrigger>
                        <TabsTrigger value="EMPLOYER" className="flex items-center gap-2 rounded-lg data-[state=active]:shadow-sm">
                          <Briefcase className="h-4 w-4" />
                          Employer
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" className="h-12 border-gray-200 focus:ring-primary/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Email Address</FormLabel>
                      <FormControl>
                        <Input placeholder="name@company.com" type="email" className="h-12 border-gray-200 focus:ring-primary/20" {...field} />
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
                      <FormLabel className="text-foreground/80">Password</FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="Create a strong password" title="At least 8 chars, 1 number, 1 uppercase" className="h-12 border-gray-200 focus:ring-primary/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80">Confirm Password</FormLabel>
                      <FormControl>
                        <PasswordInput placeholder="Repeat your password" className="h-12 border-gray-200 focus:ring-primary/20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full h-12 text-base font-bold shadow-lg shadow-primary/20 hover:scale-[1.01] transition-transform" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating account...
                    </span>
                  ) : (
                    "Register Now"
                  )}
                </Button>
              </div>
              
              <p className="text-xs text-center text-gray-500 px-4">
                By clicking "Register Now", you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
              </p>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
