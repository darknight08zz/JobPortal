"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { forgotPasswordSchema } from "@/lib/validations";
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
import { toast } from "sonner";
import { Loader2, Briefcase, ChevronLeft, MailCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof forgotPasswordSchema>) {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error("Failed to send reset link");
      }

      setIsSubmitted(true);
      toast.success("Reset link sent!");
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


  return (
    <div className="flex min-h-screen bg-muted/20 items-center justify-center p-8 font-sans">
      <div className="w-full max-w-sm space-y-8 p-10 bg-card rounded-2xl border border-border shadow-lg">
        <div className="flex justify-center mb-6">
          <Link href="/login" className="flex items-center gap-2 group">
            <div className="bg-primary p-2 rounded-xl transition-transform group-hover:scale-110">
              <Briefcase className="h-6 w-6 text-white" />
            </div>
          </Link>
        </div>

        {isSubmitted ? (
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
              <MailCheck className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-black tracking-tight text-foreground">Check your email</h1>
              <p className="text-muted-foreground font-medium text-sm">
                If an account exists for {form.getValues("email")}, we've sent instructions to reset your password.
              </p>
            </div>
            <Link href="/login" className="flex items-center justify-center gap-2 text-primary font-bold hover:underline">
              <ChevronLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-2 text-center">
              <h1 className="text-3xl font-black tracking-tight text-foreground">Reset Password</h1>
              <p className="text-muted-foreground font-medium text-sm">
                Enter your email address and we'll send you a link to reset your password.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-foreground/80">Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="john@example.com" 
                          type="email" 
                          className="h-12 rounded-xl border-gray-200 focus:ring-primary/20" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-bold rounded-xl shadow-[0_10px_20px_-5px_rgba(var(--primary),0.3)] transition-all hover:scale-[1.01] active:scale-95" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    "Send Reset Link"
                  )}
                </Button>
                
                <div className="text-center">
                  <Link href="/login" className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1">
                    <ChevronLeft className="h-4 w-4" />
                    Nevermind, I remember
                  </Link>
                </div>
              </form>
            </Form>
          </>
        )}
      </div>
    </div>
  );
}
