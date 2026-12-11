import { NextRequest } from "next/server";
import { isProfileReadyForApplication } from "@/lib/demo-data";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applicationCreateSchema } from "@/lib/validations/schemas";
import crypto from "crypto";

export async function GET() {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const query = supabase
      .from("applications")
      .select("*, jobs(*, companies(name, logo_url), job_categories(slug, name))")
      .order("updated_at", { ascending: false });

    if (!auth.isAdmin) {
      query.eq("user_id", auth.userId);
    }

    const { data, error } = await query;
    if (error) return jsonError("Failed to fetch applications", 500);
    return jsonSuccess(data ?? []);
  }

  const list = auth.isAdmin
    ? demoStore.applications
    : demoStore.applications.filter((a) => a.userId === auth.userId);

  const enriched = list.map((app) => ({
    ...app,
    job: demoStore.jobs.find((j) => j.id === app.jobId),
  }));
  return jsonSuccess(enriched);
}

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = applicationCreateSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();

      // 1. Check profile completeness
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", auth.userId)
        .single();

      if (
        !profile ||
        !profile.full_name ||
        !profile.education ||
        !Array.isArray(profile.skills) ||
        profile.skills.length === 0
      ) {
        return jsonError("Please complete your profile (education and skills) before applying.", 400);
      }

      // 2. Check job exists
      const { data: job } = await supabase
        .from("jobs")
        .select("id, title, status")
        .eq("id", parsed.jobId)
        .maybeSingle();

      if (!job || job.status !== "published") {
        return jsonError("Job not found or no longer accepting applications", 404);
      }

      // 3. Prevent duplicate application
      const { data: existing } = await supabase
        .from("applications")
        .select("id")
        .eq("user_id", auth.userId)
        .eq("job_id", parsed.jobId)
        .maybeSingle();

      if (existing) {
        return jsonError("You have already applied for this position.", 409);
      }

      // 4. Insert application
      const { data: created, error } = await supabase
        .from("applications")
        .insert({
          user_id: auth.userId,
          job_id: parsed.jobId,
          status: "applied",
          resume_url: parsed.resumeUrl ?? profile.resume_url ?? null,
          resume_file_name: parsed.resumeFileName ?? profile.resume_file_name ?? null,
          personal_notes: parsed.personalNotes,
        })
        .select()
        .single();

      if (error) return jsonError("Failed to submit application", 500);

      // 5. Create notification
      await supabase.from("notifications").insert({
        user_id: auth.userId,
        type: "application_submitted",
        title: `Application submitted: ${job.title}`,
        message: "Your application has been saved and is now under Applied status.",
        related_job_id: job.id,
      });

      return jsonSuccess(created, 201);
    }

    const profile = demoStore.getProfile(auth.userId);
    if (!isProfileReadyForApplication(profile)) {
      return jsonError("Please complete your profile (education and skills) before applying.", 400);
    }

    const job = demoStore.jobs.find((j) => j.id === parsed.jobId && j.status === "published");
    if (!job) return jsonError("Job not found", 404);

    const duplicate = demoStore.applications.some(
      (a) => a.userId === auth.userId && a.jobId === parsed.jobId
    );
    if (duplicate) {
      return jsonError("You have already applied for this position.", 409);
    }

    const now = new Date().toISOString();
    const created = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      userId: auth.userId,
      jobId: job.id,
      job,
      status: "applied" as const,
      resumeUrl: parsed.resumeUrl ?? profile?.resumeUrl ?? null,
      resumeFileName: parsed.resumeFileName ?? profile?.resumeFileName ?? null,
      personalNotes: parsed.personalNotes,
      adminNotes: "",
      appliedAt: now,
      updatedAt: now,
    };
    demoStore.applications.unshift(created);
    demoStore.notifications.unshift({
      id: crypto.randomUUID(),
      userId: auth.userId,
      type: "application_submitted",
      title: `Application submitted: ${job.title}`,
      message: `Your application to ${job.companyName} has been recorded.`,
      relatedJobId: job.id,
      isRead: false,
      createdAt: now,
    });

    return jsonSuccess(created, 201);
  } catch (err) {
    return handleValidationError(err);
  }
}
