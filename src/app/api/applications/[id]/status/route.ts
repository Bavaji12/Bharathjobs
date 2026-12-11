import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applicationStatusUpdateSchema } from "@/lib/validations/schemas";
import crypto from "crypto";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);
  if (!auth.isAdmin) {
    return jsonError("Forbidden: Only authorized administrators can update application status.", 403);
  }

  const { id } = await params;

  try {
    const body = await request.json();
    const parsed = applicationStatusUpdateSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data: updated, error } = await supabase
        .from("applications")
        .update({
          status: parsed.status,
          admin_notes: parsed.adminNotes,
        })
        .eq("id", id)
        .select("*, jobs(title)")
        .maybeSingle();

      if (error || !updated) return jsonError("Application not found", 404);

      const notifType =
        parsed.status === "interview_scheduled" ? "interview_scheduled" : "status_changed";
      await supabase.from("notifications").insert({
        user_id: updated.user_id,
        type: notifType,
        title: `Application status updated: ${parsed.status.replace("_", " ")}`,
        message: `Your application status has been updated to ${parsed.status.replace("_", " ")}.`,
        related_job_id: updated.job_id,
      });

      return jsonSuccess(updated);
    }

    const updated = demoStore.updateApplicationStatus(id, parsed.status, parsed.adminNotes);
    if (!updated) return jsonError("Application not found", 404);

    const job = demoStore.jobs.find((j) => j.id === updated.jobId);
    demoStore.notifications.unshift({
      id: crypto.randomUUID(),
      userId: updated.userId,
      type: parsed.status === "interview_scheduled" ? "interview_scheduled" : "status_changed",
      title: `${job?.title ?? "Application"} — ${parsed.status.replace("_", " ")}`,
      message: `Your application status was updated to ${parsed.status.replace("_", " ")}.`,
      relatedJobId: updated.jobId,
      isRead: false,
      createdAt: new Date().toISOString(),
    });

    return jsonSuccess(updated);
  } catch (err) {
    return handleValidationError(err);
  }
}
