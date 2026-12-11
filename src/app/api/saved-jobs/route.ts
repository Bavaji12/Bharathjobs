import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import crypto from "crypto";

export async function GET() {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("saved_jobs")
      .select("*, jobs(*, companies(name, logo_url), job_categories(slug, name))")
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false });

    if (error) return jsonError("Failed to fetch saved jobs", 500);
    return jsonSuccess(data ?? []);
  }

  const list = demoStore.savedJobs.filter((s) => s.userId === auth.userId);
  return jsonSuccess(list);
}

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  const jobId = body?.jobId as string | undefined;
  if (!jobId) return jsonError("jobId is required", 400);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("saved_jobs")
      .select("id")
      .eq("user_id", auth.userId)
      .eq("job_id", jobId)
      .maybeSingle();

    if (existing) {
      return jsonSuccess(existing, 200);
    }

    const { data, error } = await supabase
      .from("saved_jobs")
      .insert({ user_id: auth.userId, job_id: jobId })
      .select()
      .single();

    if (error) return jsonError("Failed to save job", 500);
    return jsonSuccess(data, 201);
  }

  const job = demoStore.jobs.find((j) => j.id === jobId);
  if (!job) return jsonError("Job not found", 404);

  const existing = demoStore.savedJobs.find(
    (s) => s.userId === auth.userId && s.jobId === jobId
  );
  if (existing) return jsonSuccess(existing, 200);

  const created = {
    id: `saved-${crypto.randomUUID().slice(0, 8)}`,
    userId: auth.userId,
    jobId,
    job,
    createdAt: new Date().toISOString(),
  };
  demoStore.savedJobs.unshift(created);
  return jsonSuccess(created, 201);
}
