import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jobCreateUpdateSchema } from "@/lib/validations/schemas";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*, companies(name, logo_url), job_categories(slug, name)")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return jsonError("Job not found", 404);
    return jsonSuccess(data);
  }

  const job = demoStore.jobs.find((j) => j.id === id);
  if (!job) return jsonError("Job not found", 404);
  return jsonSuccess(job);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);
  if (!auth.isAdmin) return jsonError("Forbidden: Admin access required", 403);

  const { id } = await params;
  try {
    const body = await request.json();
    const parsed = jobCreateUpdateSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("jobs")
        .update({
          title: parsed.title,
          company_id: parsed.companyId,
          category_id: parsed.categoryId,
          city: parsed.city,
          state: parsed.state,
          salary_min_lpa: parsed.salaryMinLpa,
          salary_max_lpa: parsed.salaryMaxLpa,
          salary_display: parsed.salaryDisplay,
          employment_type: parsed.employmentType,
          experience_level: parsed.experienceLevel,
          work_arrangement: parsed.workArrangement,
          is_fresher_friendly: parsed.isFresherFriendly,
          skills: parsed.skills,
          description: parsed.description,
          responsibilities: parsed.responsibilities,
          qualifications: parsed.qualifications,
          benefits: parsed.benefits,
          status: parsed.status,
          is_featured: parsed.isFeatured,
          application_deadline: parsed.applicationDeadline ?? null,
        })
        .eq("id", id)
        .select()
        .maybeSingle();

      if (error || !data) return jsonError("Job not found", 404);
      return jsonSuccess(data);
    }

    const idx = demoStore.jobs.findIndex((j) => j.id === id);
    if (idx === -1) return jsonError("Job not found", 404);
    const company = demoStore.companies.find((c) => c.id === parsed.companyId);
    const category = demoStore.categories.find((c) => c.id === parsed.categoryId);

    demoStore.jobs[idx] = {
      ...demoStore.jobs[idx],
      ...parsed,
      companyName: company?.name ?? demoStore.jobs[idx].companyName,
      categoryName: category?.name ?? demoStore.jobs[idx].categoryName,
      categorySlug: category?.slug ?? demoStore.jobs[idx].categorySlug,
    };
    return jsonSuccess(demoStore.jobs[idx]);
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);
  if (!auth.isAdmin) return jsonError("Forbidden: Admin access required", 403);

  const { id } = await params;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    if (error) return jsonError("Failed to delete job", 500);
    return jsonSuccess({ deleted: true });
  }

  const idx = demoStore.jobs.findIndex((j) => j.id === id);
  if (idx === -1) return jsonError("Job not found", 404);
  demoStore.jobs.splice(idx, 1);
  return jsonSuccess({ deleted: true });
}
