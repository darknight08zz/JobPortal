"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { employerProfileSchema } from "@/lib/validations";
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { 
  Building2 as BuildingIcon,
  Link as LinkIcon,
  Users as UsersIcon,
  Phone as PhoneIcon,
  User as UserIcon,
  MapPin as MapPinIcon,
  Save as SaveIcon,
  ArrowLeft as ArrowLeftIcon,
  Loader2 as LoaderIcon,
  Info as InfoIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";

export default function EmployerProfilePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [hasPassword, setHasPassword] = useState(true);


  const form = useForm<z.input<typeof employerProfileSchema>>({
    resolver: zodResolver(employerProfileSchema),
    defaultValues: {
      companyName: "",
      companyWebsite: "",
      industry: "",
      companySize: "",
      location: "",
      description: "",
      contactPerson: "",
      contactPhone: "",
    },
  });

  // Watch for changes to handle isDirty for beforeunload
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
        const response = await fetch("/api/profile/employer");
        if (!response.ok) throw new Error("Failed to fetch profile");
        const data = await response.json();
        
        if (data) {
          form.reset({
            companyName: data.companyName || "",
            companyWebsite: data.companyWebsite || "",
            industry: data.industry || "",
            companySize: data.companySize || "",
            location: data.location || "",
            description: data.description || "",
            contactPerson: data.contactPerson || "",
            contactPhone: data.contactPhone || "",
          });
        }
        if (data && typeof data.hasPassword === "boolean") {
          setHasPassword(data.hasPassword);
        }
      } catch (error) {

        console.error(error);
        toast.error("Failed to load company profile");
      } finally {
        setIsLoading(false);
        setTimeout(() => setIsDirty(false), 100);
      }
    }
    fetchProfile();
  }, [form]);

  async function onSubmit(values: z.input<typeof employerProfileSchema>) {
    setIsSaving(true);
    try {
      const response = await fetch("/api/profile/employer", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) throw new Error("Failed to save profile");

      toast.success("Company profile updated successfully!");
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
      <div className="container py-10 px-4 md:px-6 mx-auto max-w-4xl animate-pulse">
        <div className="h-10 w-64 bg-muted rounded mb-10" />
        <div className="space-y-8">
           <div className="h-[400px] bg-muted rounded-2xl" />
           <div className="h-[200px] bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 md:px-6 mx-auto max-w-4xl font-sans">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900">Company Profile</h1>
          <p className="text-gray-500 font-medium">Define your company brand and attract the best talent.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link href="/employer/dashboard" className="flex-1 md:flex-none">
            <Button variant="outline" className="w-full gap-2 rounded-xl h-12">
              <ArrowLeftIcon className="h-4 w-4" />
              Back
            </Button>
          </Link>
          <Button 
            onClick={form.handleSubmit(onSubmit, onError)} 
            className="flex-1 md:flex-none gap-2 rounded-xl h-12 shadow-lg shadow-primary/20 transition-all active:scale-95" 
            disabled={isSaving}
          >
            {isSaving ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <SaveIcon className="h-4 w-4" />
            )}
            Save Profile
          </Button>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-8">
          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
            <CardHeader className="bg-muted/30 pb-8">
              <div className="flex items-center gap-2 mb-1">
                <BuildingIcon className="h-4 w-4 text-primary" />
                <CardTitle className="text-lg text-gray-900">Company Details</CardTitle>
              </div>
              <CardDescription>Tell job seekers about your organization.</CardDescription>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-gray-700">Company Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Acme Inc." className="h-11 rounded-lg" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="companyWebsite"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                        <LinkIcon className="h-3.5 w-3.5" />
                        Website URL
                      </FormLabel>
                      <FormControl><Input placeholder="https://acme.inc" className="h-11 rounded-lg" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="industry"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-gray-700">Industry</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-11 rounded-lg">
                            <SelectValue placeholder="Select industry" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Technology">Technology</SelectItem>
                          <SelectItem value="Healthcare">Healthcare</SelectItem>
                          <SelectItem value="Finance">Finance</SelectItem>
                          <SelectItem value="Education">Education</SelectItem>
                          <SelectItem value="Retail">Retail</SelectItem>
                          <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="companySize"
                  render={({ field }: { field: any }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                        <UsersIcon className="h-3.5 w-3.5" />
                        Company Size
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-11 rounded-lg">
                            <SelectValue placeholder="Select size" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1–10">1–10 employees</SelectItem>
                          <SelectItem value="11–50">11–50 employees</SelectItem>
                          <SelectItem value="51–200">51–200 employees</SelectItem>
                          <SelectItem value="201–500">201–500 employees</SelectItem>
                          <SelectItem value="500+">500+ employees</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      Headquarters
                    </FormLabel>
                    <FormControl><Input placeholder="e.g. London, UK" className="h-11 rounded-lg" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                      <FormLabel className="font-bold text-gray-700">Mission & Culture</FormLabel>
                      <span className={cn(
                        "text-[10px] font-black underline underline-offset-4 tracking-widest",
                        (field.value?.length || 0) > 950 ? "text-destructive" : "text-primary/70"
                      )}>
                        {field.value?.length || 0} / 1000
                      </span>
                    </div>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your company's mission, culture, and what it's like to work with you..." 
                        className="min-h-[200px] rounded-lg border-gray-200 resize-none font-sans"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden">
             <CardHeader className="bg-muted/30 pb-8">
              <div className="flex items-center gap-2 mb-1">
                <UserIcon className="h-4 w-4 text-primary" />
                <CardTitle className="text-lg text-gray-900">Direct Contact Information</CardTitle>
              </div>
              <CardDescription>Primary point of contact for candidates.</CardDescription>
            </CardHeader>
            <CardContent className="pt-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="contactPerson"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-gray-700">Contact Person</FormLabel>
                      <FormControl><Input placeholder="John Smith" className="h-11 rounded-lg" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 font-bold text-gray-700">
                        <PhoneIcon className="h-3.5 w-3.5" />
                        Contact Phone
                      </FormLabel>
                      <FormControl><Input placeholder="+1 555 123 4567" className="h-11 rounded-lg" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>

      <DangerZone hasPassword={hasPassword} />
    </div>

  );
}
