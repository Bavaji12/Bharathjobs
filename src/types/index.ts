export type AppLanguage = "en" | "hi" | "te" | "ta" | "kn";

export type EmploymentType = "full_time" | "internship" | "part_time" | "contract";
export type ExperienceLevel = "fresher" | "0-2_years" | "2-5_years" | "5+_years";
export type WorkArrangement = "on_site" | "hybrid" | "remote";
export type JobStatus = "draft" | "published" | "archived";

export type ApplicationStatus =
  | "applied"
  | "under_review"
  | "shortlisted"
  | "interview_scheduled"
  | "selected"
  | "rejected";

export type NotificationType =
  | "application_submitted"
  | "status_changed"
  | "interview_scheduled"
  | "matching_job"
  | "profile_reminder";

export interface Company {
  id: string;
  name: string;
  logoUrl?: string | null;
  website?: string | null;
  city: string;
  state: string;
  description: string;
  isDemo: boolean;
}

export interface JobCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  companyLogoUrl?: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  title: string;
  city: string;
  state: string;
  salaryMinLpa: number;
  salaryMaxLpa: number;
  salaryDisplay: string;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  workArrangement: WorkArrangement;
  isFresherFriendly: boolean;
  skills: string[];
  description: string;
  responsibilities: string[];
  qualifications: string[];
  benefits: string[];
  status: JobStatus;
  isFeatured: boolean;
  isDemo: boolean;
  applicationDeadline?: string | null;
  postedAt: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  avatarUrl?: string | null;
  currentCity: string;
  preferredLocations: string[];
  education: string;
  collegeName: string;
  graduationYear: number | null;
  skills: string[];
  experienceLevel: ExperienceLevel;
  preferredCategories: string[];
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  isAdmin?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobApplication {
  id: string;
  userId: string;
  jobId: string;
  job?: Job;
  status: ApplicationStatus;
  resumeUrl?: string | null;
  resumeFileName?: string | null;
  personalNotes: string;
  adminNotes: string;
  appliedAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  userId: string;
  jobId: string;
  job: Job;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedJobId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface UserPreferences {
  language: AppLanguage;
  notifyNewJobs: boolean;
  notifyStatusUpdates: boolean;
  notifyInterviews: boolean;
  notifyProfileReminders: boolean;
}

export type SortOption = "latest" | "highest_salary" | "relevant";

export interface JobSearchFilters {
  q?: string;
  city?: string;
  employmentType?: EmploymentType | "";
  category?: string;
  experienceLevel?: ExperienceLevel | "";
  minSalary?: number;
  maxSalary?: number;
  workArrangement?: WorkArrangement | "";
  fresherFriendly?: boolean;
  internshipOnly?: boolean;
  sort?: SortOption;
  page?: number;
  limit?: number;
}
