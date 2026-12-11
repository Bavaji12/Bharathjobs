import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const { jobId } = await params;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("saved_jobs")
      .delete()
      .eq("user_id", auth.userId)
      .eq("job_id", jobId);

    if (error) return jsonError("Failed to remove saved job", 500);
    return jsonSuccess({ removed: true });
  }

  const idx = demoStore.savedJobs.findIndex(
    (s) => s.userId === auth.userId && s.jobId === jobId
  );
  if (idx !== -1) {
    demoStore.savedJobs.splice(idx, 1);
  }
  return jsonSuccess({ removed: true });
}
