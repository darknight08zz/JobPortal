"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { jobListingSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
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
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { DynamicListInput } from "./DynamicListInput";
import { 
  Briefcase, 
  MapPin, 
  IndianRupee, 
  Calendar, 
  Info,
  ChevronRight,
  Send,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

type JobFormValues = z.input<typeof jobListingSchema>;

interface JobFormProps {
  initialData?: Partial<z.input<typeof jobListingSchema>>;
  onSubmit: (values: z.input<typeof jobListingSchema>) => Promise<void>;
  isLoading?: boolean;
  buttonText?: string;
}

export function JobForm({ initialData, onSubmit, isLoading, buttonText }: JobFormProps) {
  const form = useForm<JobFormValues>({
    resolver: zodResolver(jobListingSchema) as any,
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      jobType: initialData?.jobType || "FULL_TIME",
      location: initialData?.location || "",
      salaryMin: initialData?.salaryMin ?? undefined,
      salaryMax: initialData?.salaryMax ?? undefined,
      currency: initialData?.currency || "INR",
      qualifications: initialData?.qualifications || [],
      responsibilities: initialData?.responsibilities || [],
      deadline: initialData?.deadline || "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const descriptionLength = form.watch("description").length;

  const onError = (errors: any) => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      form.setFocus(firstError as any);
    }
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6 bg-card p-8 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Info className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold text-card-foreground font-sans">Internal Details</h3>
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-foreground">Job Title</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. Senior Full Stack Engineer" 
                        className="h-12 rounded-xl border-gray-200 shadow-sm focus:ring-primary/20" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription className="text-xs">Professional and concise titles work best.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center mb-1">
                      <FormLabel className="font-bold text-foreground">Detailed Description</FormLabel>
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        descriptionLength < 100 || descriptionLength > 5000 ? "text-destructive" : "text-primary/70"
                      )}>
                        {descriptionLength} / 5000 chars
                      </span>
                    </div>
                    <FormControl>
                      <Textarea 
                        placeholder="Explain the role, culture, and team..." 
                        className="min-h-[300px] rounded-xl border-gray-200 shadow-sm resize-none font-sans"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription className="text-xs">Minimum 100 characters. Use clear, engaging language.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-card p-8 rounded-2xl shadow-sm border border-border">
                <DynamicListInput
                  label="Qualifications"
                  value={form.watch("qualifications")}
                  onChange={(val) => form.setValue("qualifications", val, { shouldValidate: true })}
                  placeholder="e.g. 5+ years of React experience"
                  error={form.formState.errors.qualifications?.message}
                />
              </div>
              <div className="bg-card p-8 rounded-2xl shadow-sm border border-border">
                <DynamicListInput
                  label="Responsibilities"
                  value={form.watch("responsibilities")}
                  onChange={(val) => form.setValue("responsibilities", val, { shouldValidate: true })}
                  placeholder="e.g. Mentoring junior developers"
                  error={form.formState.errors.responsibilities?.message}
                />
              </div>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-8">
            <div className="bg-card p-8 rounded-2xl shadow-sm border border-border space-y-6 sticky top-8">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold text-card-foreground">Job Metadata</h3>
              </div>

              <FormField
                control={form.control}
                name="jobType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-bold text-foreground">Contract Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 rounded-xl">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FULL_TIME">Full-time</SelectItem>
                        <SelectItem value="PART_TIME">Part-time</SelectItem>
                        <SelectItem value="CONTRACT">Contract</SelectItem>
                        <SelectItem value="TEMPORARY">Temporary</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 font-bold text-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      Work Location
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Remote or London, UK" className="h-11 rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <IndianRupee className="h-4 w-4 text-primary" />
                  <Label className="font-bold text-foreground">Compensation Range</Label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="salaryMin"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Min" 
                            className="h-11 rounded-xl" 
                            onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                            onBlur={field.onBlur}
                            value={field.value as any ?? ""}
                            name={field.name}
                            ref={field.ref}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="salaryMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Max" 
                            className="h-11 rounded-xl" 
                            onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                            onBlur={field.onBlur}
                            value={field.value as any ?? ""}
                            name={field.name}
                            ref={field.ref}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <FormItem>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-11 rounded-xl">
                            <SelectValue placeholder="Currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="INR">INR (₹)</SelectItem>
                          <SelectItem value="USD">USD ($)</SelectItem>
                          <SelectItem value="EUR">EUR (€)</SelectItem>
                          <SelectItem value="GBP">GBP (£)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 font-bold text-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Application Deadline
                    </FormLabel>
                    <FormControl>
                      <Input type="date" className="h-11 rounded-xl" {...field} />
                    </FormControl>
                    <FormDescription className="text-[10px] uppercase font-bold tracking-tighter">Optional: Leave blank for no deadline.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-xl border border-primary/10 bg-primary/5 p-4 shadow-inner">
                    <div className="space-y-0.5">
                      <FormLabel className="text-sm font-bold text-primary">Accepting Applications</FormLabel>
                      <FormDescription className="text-[10px] uppercase font-black tracking-widest text-primary/60">
                        {field.value ? "Active & Visible" : "Draft / Closed"}
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full h-12 rounded-xl gap-2 font-bold shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {buttonText || "Publish Listing"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
}
