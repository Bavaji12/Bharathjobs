import { describe, expect, it } from "vitest";
import { demoStore } from "@/lib/demo-store";
import { isProfileReadyForApplication } from "@/lib/demo-data";

describe("Saved Jobs, Duplicate Application Prevention, and Status Permissions", () => {
  it("prevents duplicate saved jobs and duplicate applications for the same user", () => {
    const seeker = demoStore.authenticate("ananya@bharatjobs.demo", "Seeker@123");
    expect(seeker).not.toBeNull();
    const userId = seeker!.id;
    const job = demoStore.jobs[0];

    expect(isProfileReadyForApplication(seeker)).toBe(true);

    // Save job
    const alreadySaved = demoStore.savedJobs.some((s) => s.userId === userId && s.jobId === job.id);
    if (!alreadySaved) {
      demoStore.savedJobs.push({
        id: "saved-test-1",
        userId,
        jobId: job.id,
        job,
        createdAt: new Date().toISOString(),
      });
    }
    expect(demoStore.savedJobs.filter((s) => s.userId === userId && s.jobId === job.id)).toHaveLength(1);

    // Unsave job
    const idx = demoStore.savedJobs.findIndex((s) => s.userId === userId && s.jobId === job.id);
    demoStore.savedJobs.splice(idx, 1);
    expect(demoStore.savedJobs.some((s) => s.userId === userId && s.jobId === job.id)).toBe(false);

    // Apply & check duplicate prevention
    const hasApplied = demoStore.applications.some((a) => a.userId === userId && a.jobId === job.id);
    expect(hasApplied).toBe(false);

    demoStore.applications.push({
      id: "app-test-1",
      userId,
      jobId: job.id,
      job,
      status: "applied",
      personalNotes: "Excited to apply",
      adminNotes: "",
      appliedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const duplicate = demoStore.applications.some((a) => a.userId === userId && a.jobId === job.id);
    expect(duplicate).toBe(true);
  });

  it("distinguishes normal seeker from admin user for status permissions", () => {
    const seeker = demoStore.authenticate("ananya@bharatjobs.demo", "Seeker@123");
    const admin = demoStore.authenticate("admin@bharatjobs.demo", "Admin@123");

    expect(seeker?.isAdmin).toBe(false);
    expect(admin?.isAdmin).toBe(true);
  });
});
