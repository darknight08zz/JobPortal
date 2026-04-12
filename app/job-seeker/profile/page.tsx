"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { jobSeekerProfileSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { DangerZone } from "@/components/DangerZone";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Briefcase, 
  GraduationCap, 
  Plus, 
  Trash2, 
  Loader2, 
  Save, 
  ArrowLeft,
  User as UserIcon,
  Phone,
  MapPin,
  Sparkles
} from "lucide-react";
import { TagInput } from "@/components/ui/tag-input";
import { ResumeUpload } from "@/components/ResumeUpload";
import { ProfileCompletion } from "@/components/ProfileCompletion";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export default function JobSeekerProfilePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [hasPassword, setHasPassword] = useState(true);


  const form = useForm<z.input<typeof jobSeekerProfileSchema>>({
    resolver: zodResolver(jobSeekerProfileSchema),
    defaultValues: {
      phone: "",
      location: "",
      bio: "",
      skills: [],
      experience: [],
      education: [],
      resumeUrl: "",
      resumeFileName: "",
    },
  });

  const { fields: expFields, append: appendExp, remove: removeExp } = useFieldArray({
    control: form.control,
    name: "experience",
  });

  const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({
    control: form.control,
    name: "education",
  });

  // Watch for changes to handle isDirty manually for beforeunload
  useEffect(() => {
    const subscription = form.watch(() => setIsDirty(true));
    return () => subscription.unsubscribe();
  }, [form]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Fetch existing profile
  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch("/api/profile/job-seeker");
        if (!response.ok) throw new Error("Failed to fetch profile");
        const data = await response.json();
        
        if (data) {
          form.reset({
            phone: data.phone || "",
            location: data.location || "",
            bio: data.bio || "",
            skills: data.skills || [],
            experience: data.experience || [],
            education: data.education || [],
            resumeUrl: data.resumeUrl || "",
            resumeFileName: data.resumeFileName || "",
          });
        }
        if (data && typeof data.hasPassword === "boolean") {
          setHasPassword(data.hasPassword);
        }
      } catch (error) {

        console.error(error);
        toast.error("Failed to load profile data");
      } finally {
        setIsLoading(false);
        // Reset dirty state after loading
        setTimeout(() => setIsDirty(false), 100);
      }
    }
    fetchProfile();
  }, [form]);

  // Completion calculation
  const watchAllFields = form.watch();
  const calculateCompletion = () => {
    const weights = {
      phone: 15,
      location: 15,
      bio: 20,
      skills: 20,
      experience: 15,
      education: 15,
    };
    let score = 0;
    if (watchAllFields.phone) score += weights.phone;
    if (watchAllFields.location) score += weights.location;
    if (watchAllFields.bio) score += weights.bio;
    if (watchAllFields.skills && watchAllFields.skills.length > 0) score += weights.skills;
    if (watchAllFields.experience && watchAllFields.experience.length > 0) score += weights.experience;
    if (watchAllFields.education && watchAllFields.education.length > 0) score += weights.education;
    return score;
  };

  async function onSubmit(values: z.input<typeof jobSeekerProfileSchema>) {
    setIsSaving(true);
    try {
      const response = await fetch("/api/profile/job-seeker", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) throw new Error("Failed to save profile");

      toast.success("Profile updated successfully!");
      setIsDirty(false);
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  const onError = (errors: any) => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      form.setFocus(firstError as any);
    }
  };


  if (isLoading) {
    return (
      <div className="container py-10 px-4 md:px-6 mx-auto max-w-5xl space-y-8 animate-pulse">
        <div className="h-8 w-64 bg-muted rounded mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="md:col-span-2 space-y-8">
             <div className="h-[400px] bg-muted rounded-2xl" />
             <div className="h-[300px] bg-muted rounded-2xl" />
           </div>
           <div className="h-[500px] bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-5xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <div className="flex items-center gap-2 text-primary mb-2">
            <Sparkles className="h-5 w-5 fill-primary/20" />
            <span className="text-sm font-bold uppercase tracking-widest text-primary/80">Professional Identity</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900">Your Profile</h1>
          <p className="text-gray-500 font-medium">This is how employers will see you. Make it count.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link href="/job-seeker/dashboard" className="flex-1 md:flex-none">
            <Button variant="outline" className="w-full gap-2 rounded-xl h-12">
              <ArrowLeft className="h-4 w-4" />
              Discard
            </Button>
          </Link>
          <Button 
            onClick={form.handleSubmit(onSubmit, onError)} 
            className="flex-1 md:flex-none gap-2 rounded-xl h-12 shadow-lg shadow-primary/20 transition-all active:scale-95" 
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-8">
              {/* Basic Info */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
                <CardHeader className="bg-muted/30 pb-8">
                  <div className="flex items-center gap-2 mb-1">
                    <UserIcon className="h-4 w-4 text-primary" />
                    <CardTitle className="text-lg">Basic Information</CardTitle>
                  </div>
                  <CardDescription>Essential contact and location details.</CardDescription>
                </CardHeader>
                <CardContent className="pt-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                            <Phone className="h-3.5 w-3.5" />
                            Phone Number
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400 border-r pr-2 h-5 flex items-center">
                                +1
                              </div>
                              <Input placeholder="(555) 000-0000" className="h-11 rounded-lg pl-12 border-gray-200" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                            <MapPin className="h-3.5 w-3.5" />
                            Location
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. San Francisco, US" className="h-11 rounded-lg border-gray-200" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center">
                          <FormLabel className="font-bold text-gray-700">Professional Bio</FormLabel>
                          <span className={cn(
                            "text-[10px] font-black tracking-widest uppercase",
                            (field.value?.length || 0) > 480 ? "text-destructive" : "text-muted-foreground"
                          )}>
                            {field.value?.length || 0} / 500
                          </span>
                        </div>
                        <FormControl>
                          <Textarea 
                            placeholder="Tell us about your career goals and what makes you unique..." 
                            className="min-h-[150px] rounded-lg border-gray-200 resize-none font-sans"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="skills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-bold text-gray-700">Skills & Expertise</FormLabel>
                        <FormControl>
                          <TagInput 
                            value={field.value} 
                            onChange={field.onChange} 
                            placeholder="Add skills like React, TypeScript, Project Management..."
                          />
                        </FormControl>
                        <FormDescription className="text-[10px] font-medium uppercase tracking-wider">
                          Type a skill and press Enter. Click the &times; to remove.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Experience */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
                <CardHeader className="bg-muted/30 flex flex-row items-center justify-between pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Briefcase className="h-4 w-4 text-primary" />
                      <CardTitle className="text-lg">Work Experience</CardTitle>
                    </div>
                    <CardDescription>Your career history so far.</CardDescription>
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => appendExp({ company: "", position: "", startDate: "", current: false })}
                    className="gap-2 rounded-lg border-primary/20 text-primary hover:bg-primary/5"
                  >
                    <Plus className="h-3 w-3" />
                    Add Entry
                  </Button>
                </CardHeader>
                <CardContent className="pt-8 space-y-10">
                  {expFields.length === 0 && (
                     <div className="text-center py-10 border-2 border-dashed border-muted rounded-xl bg-muted/5">
                        <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground font-medium">No experience added yet</p>
                     </div>
                  )}
                  {expFields.map((field, index) => (
                    <div key={field.id} className="relative p-6 border border-gray-100 rounded-xl bg-gray-50/30 space-y-6">
                      <button 
                        type="button"
                        onClick={() => removeExp(index)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`experience.${index}.company`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Company Name</FormLabel>
                              <FormControl><Input className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`experience.${index}.position`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Position Title</FormLabel>
                              <FormControl><Input className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div className="grid grid-cols-2 gap-2">
                          <FormField
                            control={form.control}
                            name={`experience.${index}.startDate`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs font-bold uppercase text-gray-500">Start Date</FormLabel>
                                <FormControl><Input type="date" className="h-10 bg-white" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`experience.${index}.endDate`}
                            disabled={watchAllFields.experience?.[index]?.current}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs font-bold uppercase text-gray-500">End Date</FormLabel>
                                <FormControl><Input type="date" className="h-10 bg-white disabled:opacity-30" {...field} /></FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`experience.${index}.current`}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-2 space-y-0 h-10 pb-2">
                              <FormControl>
                                <Checkbox 
                                  checked={field.value} 
                                  onCheckedChange={field.onChange}
                                />
                              </FormControl>
                              <FormLabel className="text-xs font-bold text-gray-600 cursor-pointer">I currently work here</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Education */}
              <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
                <CardHeader className="bg-muted/30 flex flex-row items-center justify-between pb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <GraduationCap className="h-4 w-4 text-primary" />
                      <CardTitle className="text-lg">Education</CardTitle>
                    </div>
                    <CardDescription>Academic qualifications.</CardDescription>
                  </div>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => appendEdu({ institution: "", degree: "", field: "", graduationYear: "" })}
                    className="gap-2 rounded-lg border-primary/20 text-primary hover:bg-primary/5"
                  >
                    <Plus className="h-3 w-3" />
                    Add Education
                  </Button>
                </CardHeader>
                <CardContent className="pt-8 space-y-10">
                  {eduFields.length === 0 && (
                     <div className="text-center py-10 border-2 border-dashed border-muted rounded-xl bg-muted/5">
                        <GraduationCap className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground font-medium">No education added yet</p>
                     </div>
                  )}
                  {eduFields.map((field, index) => (
                    <div key={field.id} className="relative p-6 border border-gray-100 rounded-xl bg-gray-50/30 space-y-6">
                      <button 
                        type="button"
                        onClick={() => removeEdu(index)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`education.${index}.institution`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Institution</FormLabel>
                              <FormControl><Input className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name={`education.${index}.degree`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Degree</FormLabel>
                              <FormControl><Input className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`education.${index}.field`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Field of Study</FormLabel>
                              <FormControl><Input className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name={`education.${index}.graduationYear`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-bold uppercase text-gray-500">Graduation Year</FormLabel>
                              <FormControl><Input placeholder="YYYY" className="h-10 bg-white" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </form>
          </Form>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden sticky top-8">
             <div className="bg-primary/5 p-8 border-b border-primary/10">
                <ProfileCompletion percentage={calculateCompletion()} />
             </div>
             <CardHeader className="pt-8">
                <CardTitle className="text-lg">Resume & Media</CardTitle>
                <CardDescription>Upload your professional resume for employers.</CardDescription>
             </CardHeader>
             <CardContent className="space-y-6 pb-8">
                <ResumeUpload 
                  currentFile={watchAllFields.resumeFileName} 
                  resumeUrl={watchAllFields.resumeUrl}
                  onUploadSuccess={(url, fileName) => {
                    form.setValue("resumeUrl", url);
                    form.setValue("resumeFileName", fileName);
                    setIsDirty(true);
                  }} 
                />
                
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 italic text-px text-amber-900 leading-relaxed font-medium">
                  "A strong resume and a clear bio increase your chances of being shortlisted by 3x."
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
      
      <DangerZone hasPassword={hasPassword} />
    </div>

  );
}
