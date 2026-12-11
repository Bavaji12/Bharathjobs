import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);
  if (!auth.isAdmin) return jsonError("Forbidden: Admin access required", 403);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [{ count: usersCount }, { count: jobsCount }, { data: apps }, { data: companies }, { data: categories }] =
      await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("jobs").select("*", { count: "exact", head: true }),
        supabase.from("applications").select("status"),
        supabase.from("companies").select("*").order("name"),
        supabase.from("job_categories").select("*").order("name"),
      ]);

    return jsonSuccess({
      totalUsers: usersCount ?? 0,
      totalJobs: jobsCount ?? 0,
      totalApplications: apps?.length ?? 0,
      companies: companies ?? [],
      categories: categories ?? [],
      applicationsByStatus: (apps ?? []).reduce<Record<string, number>>((acc, row: { status: string }) => {
        acc[row.status] = (acc[row.status] ?? 0) + 1;
        return acc;
      }, {}),
    });
  }

  const applicationsByStatus = demoStore.applications.reduce<Record<string, number>>((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1;
    return acc;
  }, {});

  return jsonSuccess({
    totalUsers: demoStore.users.size,
    totalJobs: demoStore.jobs.length,
    totalApplications: demoStore.applications.length,
    companies: demoStore.companies,
    categories: demoStore.categories,
    applicationsByStatus,
  });
}
