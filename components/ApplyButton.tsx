"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, FileText, Send, User, Mail, Link as LinkIcon, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { applicationSchema } from "@/lib/validations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface ApplyButtonProps {
  jobId: string;
  userRole?: string;
  hasAppliedInitial?: boolean;
}

export default function ApplyButton({ jobId, userRole, hasAppliedInitial = false }: ApplyButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [hasApplied, setHasApplied] = useState(hasAppliedInitial);
  
  const router = useRouter();

  const form = useForm<z.input<typeof applicationSchema>>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      jobId: jobId,
      coverLetter: "",
      applicantName: "",
      applicantEmail: "",
    },
  });

  // Fetch profile and sync form
  useEffect(() => {
    if (isOpen && userRole === "JOB_SEEKER") {
      if (!profile) {
        const fetchProfile = async () => {
          setIsFetchingProfile(true);
          try {
            const response = await fetch("/api/profile/job-seeker");
            if (response.ok) {
              const data = await response.json();
              setProfile(data);
              
              // Set form defaults from profile
              form.reset({
                jobId: jobId,
                coverLetter: form.getValues("coverLetter"),
                applicantName: data?.user?.name || "",
                applicantEmail: data?.user?.email || "",
              });
            }
          } catch (error) {
            console.error("Failed to fetch profile:", error);
          } finally {
            setIsFetchingProfile(false);
          }
        };
        fetchProfile();
      }
    }
  }, [isOpen, userRole, profile, form, jobId]);

  const onSubmit = async (values: z.input<typeof applicationSchema>) => {
    if (!profile?.resumeUrl) {
      toast.error("Please upload a resume in your profile before applying.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      
      if (response.status === 409) {
        toast.error("You've already applied to this position.");
        setHasApplied(true);
        setIsOpen(false);
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      toast.success("Application submitted successfully!");
      setHasApplied(true);
      setIsOpen(false);
      router.refresh();
    } catch (error: any) {
      if (error.message === "You have already applied for this job.") {
         setHasApplied(true);
      }
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const onError = (errors: any) => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      form.setFocus(firstError as any);
    }
  };


  if (!userRole) {
    return (
      <Link href={`/login?callbackUrl=/jobs/${jobId}`} className="w-full">
        <Button className="w-full shadow-lg py-7 text-lg font-black rounded-2xl">Sign in to Apply</Button>
      </Link>
    );
  }

  if (userRole !== "JOB_SEEKER") {
    return (
      <Button className="w-full py-7 text-lg font-black rounded-2xl" variant="outline" disabled>
        Employers cannot Apply
      </Button>
    );
  }

  if (hasApplied) {
    return (
      <Button className="w-full py-7 text-lg font-black rounded-2xl cursor-default bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border-emerald-100" variant="outline">
        <CheckCircle2 className="mr-2 h-5 w-5" />
        Applied
      </Button>
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            className="w-full shadow-xl shadow-primary/20 py-7 text-lg font-black rounded-2xl transition-all hover:scale-[1.02] active:scale-95"
            onClick={() => setIsOpen(true)}
          >
            Apply for this position
          </Button>
        }
      />
      <SheetContent className="sm:max-w-[540px] font-sans overflow-y-auto">
        <SheetHeader className="text-left space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <FileText className="h-6 w-6 text-primary" />
             </div>
             <div>
                <SheetTitle className="text-3xl font-black tracking-tight">Apply Now</SheetTitle>
                <SheetDescription className="text-base font-medium">
                  Complete your application for this role.
                </SheetDescription>
             </div>
          </div>
        </SheetHeader>

        <Separator className="my-8" />

        {isFetchingProfile ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
             <Loader2 className="h-10 w-10 animate-spin text-primary" />
             <p className="font-bold text-gray-500">Loading your profile details...</p>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-8 pb-10">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Your Information</h3>
                  <div className="grid gap-4">
                    <FormField
                      control={form.control}
                      name="applicantName"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                           <FormLabel className="font-bold text-gray-700">Full Name</FormLabel>
                           <FormControl>
                             <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input {...field} className="pl-10 bg-gray-50/50 border-gray-100 font-bold" placeholder="Your full name" />
                             </div>
                           </FormControl>
                           <FormMessage className="text-[10px] font-bold" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="applicantEmail"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                           <FormLabel className="font-bold text-gray-700">Email Address</FormLabel>
                           <FormControl>
                             <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input {...field} className="pl-10 bg-gray-50/50 border-gray-100 font-bold" placeholder="Your email address" />
                             </div>
                           </FormControl>
                           <FormMessage className="text-[10px] font-bold" />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Resume Status</h3>
                  {profile?.resumeUrl ? (
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                             <FileText className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                             <p className="font-black text-emerald-900 text-sm leading-none">{profile.resumeFileName || "resume.pdf"}</p>
                             <p className="text-xs text-emerald-600 font-bold mt-1">Ready to submit</p>
                          </div>
                       </div>
                       <Button
                          variant="ghost"
                          size="sm"
                          nativeButton={false}
                          render={
                            <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
                              <LinkIcon className="h-3 w-3 mr-1" />
                              View
                            </a>
                          }
                          className="h-8 text-emerald-700 font-bold hover:bg-white"
                        />
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl bg-rose-50 border border-rose-100">
                       <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                             <AlertCircle className="h-5 w-5 text-rose-600" />
                          </div>
                          <div>
                             <p className="font-black text-rose-900 leading-tight">No resume uploaded</p>
                             <p className="text-xs text-rose-600 font-bold mt-1 leading-relaxed">
                               You must upload a resume to your profile before you can apply for jobs.
                             </p>
                             <Button
                                variant="link"
                                nativeButton={false}
                                render={<Link href="/job-seeker/profile">Go to Profile →</Link>}
                                className="p-0 h-auto text-rose-700 font-black mt-2 text-xs uppercase tracking-wider"
                              />
                          </div>
                       </div>
                    </div>
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="coverLetter"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <div className="flex justify-between items-center">
                         <FormLabel className="text-sm font-black uppercase tracking-widest text-gray-400">Cover Letter (Optional)</FormLabel>
                         <span className="text-[10px] font-black text-gray-400">{field.value?.length || 0}/1000</span>
                      </div>
                      <FormControl>
                        <Textarea
                          placeholder="Tell the employer why you're the perfect fit for this role..."
                          className="min-h-[250px] rounded-2xl border-gray-100 bg-gray-50/30 font-medium focus:bg-white transition-colors p-4"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="font-bold text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <SheetFooter className="flex-col sm:flex-col gap-3">
                <Button 
                  type="submit" 
                  className="w-full h-14 text-lg font-black rounded-2xl shadow-xl shadow-primary/10" 
                  disabled={isLoading || !profile?.resumeUrl}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Submit Application
                    </>
                  )}
                </Button>
                <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                   By submitting, you agree to share your profile with the employer.
                </p>
              </SheetFooter>
            </form>
          </Form>
        )}
      </SheetContent>
    </Sheet>
  );
}
