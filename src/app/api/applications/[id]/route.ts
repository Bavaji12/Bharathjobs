import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { applicationNotesSchema } from "@/lib/validations/schemas";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const { id } = await params;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("applications")
      .select("*, jobs(*)")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return jsonError("Application not found", 404);
    if (data.user_id !== auth.userId && !auth.isAdmin) return jsonError("Forbidden", 403);
    return jsonSuccess(data);
  }

  const app = demoStore.applications.find((a) => a.id === id);
  if (!app) return jsonError("Application not found", 404);
  if (app.userId !== auth.userId && !auth.isAdmin) return jsonError("Forbidden", 403);
  return jsonSuccess(app);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const { id } = await params;

  try {
    const body = await request.json();
    // Explicitly reject any attempt by non-admin to pass official status here
    if ("status" in body) {
      return jsonError("Forbidden: Job seekers cannot modify official application status.", 403);
    }

    const parsed = applicationNotesSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data: existing } = await supabase
        .from("applications")
        .select("id, user_id")
        .eq("id", id)
        .maybeSingle();

      if (!existing) return jsonError("Application not found", 404);
      if (existing.user_id !== auth.userId) return jsonError("Forbidden", 403);

      const { data, error } = await supabase
        .from("applications")
        .update({ personal_notes: parsed.personalNotes })
        .eq("id", id)
        .select()
        .single();

      if (error) return jsonError("Failed to update notes", 500);
      return jsonSuccess(data);
    }

    const app = demoStore.applications.find((a) => a.id === id);
    if (!app) return jsonError("Application not found", 404);
    if (app.userId !== auth.userId) return jsonError("Forbidden", 403);

    app.personalNotes = parsed.personalNotes;
    app.updatedAt = new Date().toISOString();
    return jsonSuccess(app);
  } catch (err) {
    return handleValidationError(err);
  }
}
