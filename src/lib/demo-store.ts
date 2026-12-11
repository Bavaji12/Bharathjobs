import { DEMO_CATEGORIES, DEMO_COMPANIES, DEMO_JOBS } from "@/lib/demo-data";
import {
  AppNotification,
  ApplicationStatus,
  Company,
  Job,
  JobApplication,
  JobCategory,
  SavedJob,
  UserPreferences,
  UserProfile,
} from "@/types";
import crypto from "crypto";

interface DemoUserRecord {
  profile: UserProfile;
  passwordHash: string;
}

class DemoMemoryStore {
  users = new Map<string, DemoUserRecord>();
  jobs: Job[] = [...DEMO_JOBS];
  companies: Company[] = [...DEMO_COMPANIES];
  categories: JobCategory[] = [...DEMO_CATEGORIES];
  applications: JobApplication[] = [];
  savedJobs: SavedJob[] = [];
  notifications: AppNotification[] = [];
  preferences = new Map<string, UserPreferences>();

  constructor() {
    // Seed one demo seeker and one demo admin for evaluation (non-plaintext hash)
    this.seedDemoAccounts();
  }

  private hash(password: string): string {
    return crypto.createHash("sha256").update(`bharatjobs-demo:${password}`).digest("hex");
  }

  private seedDemoAccounts() {
    const seekerId = "demo-seeker-1";
    this.users.set(seekerId, {
      passwordHash: this.hash("Seeker@123"),
      profile: {
        id: seekerId,
        fullName: "Ananya Sharma",
        email: "ananya@bharatjobs.demo",
        mobileNumber: "9876543210",
        currentCity: "Tirupati",
        preferredLocations: ["Tirupati", "Hyderabad", "Bengaluru"],
        education: "B.Tech Computer Science",
        collegeName: "SV University College of Engineering",
        graduationYear: 2026,
        skills: ["Kotlin", "TypeScript", "React", "Next.js", "SQL"],
        experienceLevel: "fresher",
        preferredCategories: ["software-development", "android-development"],
        resumeFileName: "Ananya_Sharma_Resume.pdf",
        resumeUrl: "/api/profile/resume?demo=1",
        isAdmin: false,
      },
    });

    const adminId = "demo-admin-1";
    this.users.set(adminId, {
      passwordHash: this.hash("Admin@123"),
      profile: {
        id: adminId,
        fullName: "BharatJobs Admin",
        email: "admin@bharatjobs.demo",
        mobileNumber: "9000000001",
        currentCity: "Hyderabad",
        preferredLocations: ["Hyderabad"],
        education: "M.Tech",
        collegeName: "IIIT Hyderabad",
        graduationYear: 2020,
        skills: ["Recruitment", "Operations"],
        experienceLevel: "5+_years",
        preferredCategories: [],
        isAdmin: true,
      },
    });

    this.notifications.push({
      id: "notif-1",
      userId: seekerId,
      type: "matching_job",
      title: "New Android Developer Intern in Tirupati",
      message: "Tirumala TechLabs (Demo) posted a role matching your Kotlin skill.",
      relatedJobId: "job-001",
      isRead: false,
      createdAt: new Date(Date.now() - 3_600_000).toISOString(),
    });
  }

  registerUser(input: {
    fullName: string;
    email: string;
    mobileNumber: string;
    password: string;
    graduationYear: number;
    education: string;
  }): { error?: string; profile?: UserProfile } {
    const normalizedEmail = input.email.trim().toLowerCase();
    for (const rec of this.users.values()) {
      if (rec.profile.email.toLowerCase() === normalizedEmail) {
        return { error: "An account with this email already exists." };
      }
    }
    const id = crypto.randomUUID();
    const profile: UserProfile = {
      id,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      mobileNumber: input.mobileNumber.trim(),
      currentCity: "",
      preferredLocations: [],
      education: input.education.trim(),
      collegeName: "",
      graduationYear: input.graduationYear,
      skills: [],
      experienceLevel: "fresher",
      preferredCategories: [],
      isAdmin: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.users.set(id, { passwordHash: this.hash(input.password), profile });
    this.preferences.set(id, {
      language: "en",
      notifyNewJobs: true,
      notifyStatusUpdates: true,
      notifyInterviews: true,
      notifyProfileReminders: true,
    });
    this.notifications.unshift({
      id: crypto.randomUUID(),
      userId: id,
      type: "profile_reminder",
      title: "Complete your BharatJobs profile",
      message: "Add your skills and resume to unlock 1-click job applications.",
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    return { profile };
  }

  authenticate(email: string, password: string): UserProfile | null {
    const normalized = email.trim().toLowerCase();
    const expectedHash = this.hash(password);
    for (const rec of this.users.values()) {
      if (rec.profile.email.toLowerCase() === normalized && rec.passwordHash === expectedHash) {
        return rec.profile;
      }
    }
    return null;
  }

  getProfile(userId: string): UserProfile | null {
    return this.users.get(userId)?.profile ?? null;
  }

  updateProfile(userId: string, patch: Partial<UserProfile>): UserProfile | null {
    const rec = this.users.get(userId);
    if (!rec) return null;
    rec.profile = { ...rec.profile, ...patch, id: userId, updatedAt: new Date().toISOString() };
    return rec.profile;
  }

  updateApplicationStatus(appId: string, status: ApplicationStatus, adminNotes: string): JobApplication | null {
    const app = this.applications.find((a) => a.id === appId);
    if (!app) return null;
    app.status = status;
    if (adminNotes) app.adminNotes = adminNotes;
    app.updatedAt = new Date().toISOString();
    return app;
  }
}

const globalForDemo = globalThis as unknown as { __bharatJobsDemoStore?: DemoMemoryStore };
export const demoStore = globalForDemo.__bharatJobsDemoStore ?? new DemoMemoryStore();
globalForDemo.__bharatJobsDemoStore = demoStore;
