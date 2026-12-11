import { NextRequest } from "next/server";
import { filterAndSortJobs } from "@/lib/demo-data";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jobCreateUpdateSchema } from "@/lib/validations/schemas";
import { EmploymentType, ExperienceLevel, Job, JobSearchFilters, SortOption, WorkArrangement } from "@/types";
import crypto from "crypto";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const filters: JobSearchFilters = {
    q: searchParams.get("q") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    employmentType: (searchParams.get("employmentType") as EmploymentType) || undefined,
    category: searchParams.get("category") ?? undefined,
    experienceLevel: (searchParams.get("experienceLevel") as ExperienceLevel) || undefined,
    minSalary: searchParams.get("minSalary") ? Number(searchParams.get("minSalary")) : undefined,
    maxSalary: searchParams.get("maxSalary") ? Number(searchParams.get("maxSalary")) : undefined,
    workArrangement: (searchParams.get("workArrangement") as WorkArrangement) || undefined,
    fresherFriendly: searchParams.get("fresherFriendly") === "true",
    internshipOnly: searchParams.get("internshipOnly") === "true",
    sort: (searchParams.get("sort") as SortOption) || "latest",
    page: Math.max(1, Number(searchParams.get("page") ?? "1")),
    limit: Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "12"))),
  };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*, companies(name, logo_url), job_categories(slug, name)")
      .eq("status", "published")
      .order("posted_at", { ascending: false });

    if (error) {
      return jsonError("Failed to fetch jobs", 500);
    }

    const mapped: Job[] = (data ?? []).map((row: Record<string, unknown>) => {
      const company = row.companies as { name?: string; logo_url?: string | null } | null;
      const category = row.job_categories as { slug?: string; name?: string } | null;
      return {
        id: row.id as string,
        companyId: row.company_id as string,
        companyName: company?.name ?? "Company",
        companyLogoUrl: company?.logo_url ?? null,
        categoryId: row.category_id as string,
        categorySlug: category?.slug ?? "",
        categoryName: category?.name ?? "",
        title: row.title as string,
        city: row.city as string,
        state: row.state as string,
        salaryMinLpa: Number(row.salary_min_lpa),
        salaryMaxLpa: Number(row.salary_max_lpa),
        salaryDisplay: row.salary_display as string,
        employmentType: row.employment_type as EmploymentType,
        experienceLevel: row.experience_level as ExperienceLevel,
        workArrangement: row.work_arrangement as WorkArrangement,
        isFresherFriendly: Boolean(row.is_fresher_friendly),
        skills: (row.skills as string[]) ?? [],
        description: row.description as string,
        responsibilities: (row.responsibilities as string[]) ?? [],
        qualifications: (row.qualifications as string[]) ?? [],
        benefits: (row.benefits as string[]) ?? [],
        status: row.status as Job["status"],
        isFeatured: Boolean(row.is_featured),
        isDemo: Boolean(row.is_demo),
        applicationDeadline: (row.application_deadline as string | null) ?? null,
        postedAt: row.posted_at as string,
      };
    });

    const sorted = filterAndSortJobs(mapped, filters);
    const total = sorted.length;
    const start = ((filters.page ?? 1) - 1) * (filters.limit ?? 12);
    const items = sorted.slice(start, start + (filters.limit ?? 12));
    return jsonSuccess({ items, total, page: filters.page, limit: filters.limit });
  }

  const sorted = filterAndSortJobs(demoStore.jobs, filters);
  const total = sorted.length;
  const start = ((filters.page ?? 1) - 1) * (filters.limit ?? 12);
  const items = sorted.slice(start, start + (filters.limit ?? 12));
  return jsonSuccess({ items, total, page: filters.page, limit: filters.limit });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);
  if (!auth.isAdmin) return jsonError("Forbidden: Admin access required", 403);

  try {
    const body = await request.json();
    const parsed = jobCreateUpdateSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("jobs")
        .insert({
          company_id: parsed.companyId,
          category_id: parsed.categoryId,
          title: parsed.title,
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
          is_demo: false,
          application_deadline: parsed.applicationDeadline ?? null,
        })
        .select()
        .single();

      if (error) return jsonError("Failed to create job listing", 500);
      return jsonSuccess(data, 201);
    }

    const company = demoStore.companies.find((c) => c.id === parsed.companyId);
    const category = demoStore.categories.find((c) => c.id === parsed.categoryId);
    if (!company || !category) return jsonError("Invalid company or category", 400);

    const newJob: Job = {
      id: `job-${crypto.randomUUID().slice(0, 8)}`,
      companyId: company.id,
      companyName: company.name,
      categoryId: category.id,
      categorySlug: category.slug,
      categoryName: category.name,
      title: parsed.title,
      city: parsed.city,
      state: parsed.state,
      salaryMinLpa: parsed.salaryMinLpa,
      salaryMaxLpa: parsed.salaryMaxLpa,
      salaryDisplay: parsed.salaryDisplay,
      employmentType: parsed.employmentType,
      experienceLevel: parsed.experienceLevel,
      workArrangement: parsed.workArrangement,
      isFresherFriendly: parsed.isFresherFriendly,
      skills: parsed.skills,
      description: parsed.description,
      responsibilities: parsed.responsibilities,
      qualifications: parsed.qualifications,
      benefits: parsed.benefits,
      status: parsed.status,
      isFeatured: parsed.isFeatured,
      isDemo: true,
      applicationDeadline: parsed.applicationDeadline ?? null,
      postedAt: new Date().toISOString(),
    };
    demoStore.jobs.unshift(newJob);
    return jsonSuccess(newJob, 201);
  } catch (err) {
    return handleValidationError(err);
  }
}
