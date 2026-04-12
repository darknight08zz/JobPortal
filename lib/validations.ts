import { z } from "zod";
import DOMPurify from "isomorphic-dompurify";

const sanitize = (val: string) => 
  DOMPurify.sanitize(val, { 
    ALLOWED_TAGS: ["b", "strong", "i", "em", "ul", "ol", "li", "p", "br", "a"],
    ALLOWED_ATTR: ["href", "target", "rel"]
  }).trim();

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  token: z.string().min(1, "Token is required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const apiRegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter"),
  role: z.enum(["EMPLOYER", "JOB_SEEKER"]),
});

export const registerSchema = apiRegisterSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const jobListingSchema = z.object({
  title: z.string().min(3, "Title too short").max(100, "Title too long").transform(sanitize),
  description: z.string().min(100, "Description should be at least 100 characters").max(5000, "Description too long").transform(sanitize),
  jobType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY"]),
  location: z.string().min(2, "Location is required"),
  salaryMin: z.coerce.number().optional(),
  salaryMax: z.coerce.number().optional(),
  currency: z.string().default("INR"),
  qualifications: z.array(z.string().transform(sanitize)).min(1, "At least one qualification required"),
  responsibilities: z.array(z.string().transform(sanitize)).min(1, "At least one responsibility required"),
  deadline: z.string().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const applicationStatusUpdateSchema = z.object({
  status: z.enum(["REVIEWED", "SHORTLISTED", "REJECTED", "ACCEPTED"]),
  rejectionReason: z.string().optional().transform(v => v ? sanitize(v) : v),
});

export const applicationSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  coverLetter: z.string().max(1000, "Cover letter too long").optional().transform(v => v ? sanitize(v) : v),
  applicantName: z.string().min(2, "Name is required").optional().transform(v => v ? sanitize(v) : v),
  applicantEmail: z.string().email("Invalid email").optional(),
});

export const employerProfileSchema = z.object({
  companyName: z.string().min(2, "Company name is required").transform(sanitize),
  companyWebsite: z.string().url("Invalid website URL").or(z.literal("")),
  industry: z.string().min(1, "Industry is required"),
  companySize: z.string().min(1, "Company size is required"),
  location: z.string().min(2, "Location is required"),
  description: z.string().max(1000, "Description cannot exceed 1000 characters").transform(sanitize),
  contactPerson: z.string().min(2, "Contact person name is required").transform(sanitize),
  contactPhone: z.string().min(10, "Invalid phone number"),
});

export const jobSeekerProfileSchema = z.object({
  phone: z.string().min(10, "Invalid phone number"),
  location: z.string().min(2, "Location is required"),
  bio: z.string().max(500, "Bio cannot exceed 500 characters").transform(sanitize),
  skills: z.array(z.string().transform(sanitize)).min(1, "Add at least one skill"),
  experience: z.array(z.object({
    company: z.string().min(1, "Company name required"),
    position: z.string().min(1, "Position required"),
    startDate: z.string().min(1, "Start date required"),
    endDate: z.string().optional(),
    current: z.boolean(),
  })),
  education: z.array(z.object({
    institution: z.string().min(1, "Institution required"),
    degree: z.string().min(1, "Degree required"),
    field: z.string().min(1, "Field of study required"),
    graduationYear: z.string().min(4, "Invalid year"),
  })),
  resumeUrl: z.string().optional().or(z.literal("")),
  resumeFileName: z.string().optional().or(z.literal("")),
});

export const deleteAccountSchema = z.object({
  password: z.string().optional(),
  confirmDelete: z.string().refine((val) => val === "DELETE", {
    message: "Please type DELETE to confirm",
  }),
});



