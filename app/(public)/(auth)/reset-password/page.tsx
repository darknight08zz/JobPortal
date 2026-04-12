"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { resetPasswordSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { toast } from "sonner";
import { Loader2, Briefcase, ShieldCheck, CheckCircle2 } from "lucide-react";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
      token: token || "",
    },
  });

  // Handle case where token is missing
  if (!token) {
    return (
      <div className="flex min-h-screen bg-muted/20 items-center justify-center p-8 font-sans">
        <div className="w-full max-w-sm space-y-6 p-10 bg-card rounded-2xl border border-border shadow-lg text-center">
          <div className="bg-destructive/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <ShieldCheck className="h-8 w-8 text-destructive" strokeWidth={1} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">Invalid Request</h1>
          <p className="text-muted-foreground text-sm font-medium">
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <Link href="/forgot-password">
            <Button className="w-full mt-4 h-12 rounded-xl font-bold">Request New Link</Button>
          </Link>
        </div>
      </div>
    );
  }

  async function onSubmit(values: z.infer<typeof resetPasswordSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }

      setIsSuccess(true);
      toast.success("Password reset successfully!");
      
      // Auto redirect after delay
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (error: any) {
      toast.error(error.message || "Something went wrong. Please try again.");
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
    <div className="flex min-h-screen bg-muted/20 items-center justify-center p-8 font-sans">
      <div className="w-full max-w-sm space-y-8 p-10 bg-card rounded-2xl border border-border shadow-lg">
        {isSuccess ? (
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-black tracking-tight text-foreground">Success!</h1>
              <p className="text-muted-foreground font-medium text-sm">
                Your password has been updated. You are being redirected to the login page...
              </p>
            </div>
            <Link href="/login">
              <Button className="w-full h-12 rounded-xl font-bold">Go to Login Now</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2 text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-primary/10 p-3 rounded-2xl">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-foreground">New Password</h1>
              <p className="text-muted-foreground font-medium text-sm">
                Set a strong password to secure your account.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-foreground/80">New Password</FormLabel>
                        <FormControl>
                          <PasswordInput 
                            placeholder="Min. 8 characters" 
                            className="h-12 rounded-xl" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-foreground/80">Confirm New Password</FormLabel>
                        <FormControl>
                          <PasswordInput 
                            placeholder="Repeat password" 
                            className="h-12 rounded-xl" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold rounded-xl shadow-[0_10px_20px_-5px_rgba(var(--primary),0.3)] transition-all hover:scale-[1.01] active:scale-95" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Updating...
                    </span>
                  ) : (
                    "Reset Password"
                  )}
                </Button>
              </form>
            </Form>
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
