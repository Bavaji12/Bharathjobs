import { z } from "zod";

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
    email: z.string().trim().email("Enter a valid email address"),
    mobileNumber: z
      .string()
      .trim()
      .regex(INDIAN_MOBILE_REGEX, "Enter a valid 10-digit Indian mobile number starting with 6-9"),
    password: strongPasswordSchema,
    confirmPassword: z.string(),
    graduationYear: z.coerce
      .number()
      .int()
      .min(1990, "Enter a valid graduation year")
      .max(2035, "Enter a valid graduation year"),
    education: z.string().trim().min(2, "Education qualification is required").max(120),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  mobileNumber: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE_REGEX, "Enter a valid 10-digit Indian mobile number"),
  currentCity: z.string().trim().max(80).default(""),
  preferredLocations: z.array(z.string().trim()).default([]),
  education: z.string().trim().max(120).default(""),
  collegeName: z.string().trim().max(150).default(""),
  graduationYear: z.coerce.number().int().min(1990).max(2035).nullable().optional(),
  skills: z.array(z.string().trim().min(1)).default([]),
  experienceLevel: z.enum(["fresher", "0-2_years", "2-5_years", "5+_years"]).default("fresher"),
  preferredCategories: z.array(z.string().trim()).default([]),
});

export const applicationCreateSchema = z.object({
  jobId: z.string().min(1, "Job ID is required"),
  resumeUrl: z.string().nullable().optional(),
  resumeFileName: z.string().nullable().optional(),
  personalNotes: z.string().max(1000).optional().default(""),
});

export const applicationNotesSchema = z.object({
  personalNotes: z.string().max(1000, "Notes cannot exceed 1000 characters"),
});

export const applicationStatusUpdateSchema = z.object({
  status: z.enum([
    "applied",
    "under_review",
    "shortlisted",
    "interview_scheduled",
    "selected",
    "rejected",
  ]),
  adminNotes: z.string().max(1000).optional().default(""),
});

export const jobCreateUpdateSchema = z
  .object({
    title: z.string().trim().min(3, "Job title is required").max(140),
    companyId: z.string().min(1, "Company is required"),
    categoryId: z.string().min(1, "Category is required"),
    city: z.string().trim().min(2, "City is required"),
    state: z.string().trim().min(2, "State is required"),
    salaryMinLpa: z.coerce.number().min(0),
    salaryMaxLpa: z.coerce.number().min(0),
    salaryDisplay: z.string().trim().min(2, "Salary display is required"),
    employmentType: z.enum(["full_time", "internship", "part_time", "contract"]),
    experienceLevel: z.enum(["fresher", "0-2_years", "2-5_years", "5+_years"]),
    workArrangement: z.enum(["on_site", "hybrid", "remote"]),
    isFresherFriendly: z.boolean().default(false),
    skills: z.array(z.string().trim().min(1)).min(1, "At least one skill is required"),
    description: z.string().trim().min(20, "Description must be at least 20 characters"),
    responsibilities: z.array(z.string().trim().min(1)).default([]),
    qualifications: z.array(z.string().trim().min(1)).default([]),
    benefits: z.array(z.string().trim().min(1)).default([]),
    status: z.enum(["draft", "published", "archived"]).default("published"),
    isFeatured: z.boolean().default(false),
    applicationDeadline: z.string().nullable().optional(),
  })
  .refine((data) => data.salaryMaxLpa >= data.salaryMinLpa, {
    message: "Maximum salary must be greater than or equal to minimum salary",
    path: ["salaryMaxLpa"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type JobCreateUpdateInput = z.infer<typeof jobCreateUpdateSchema>;
