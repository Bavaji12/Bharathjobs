import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH() {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", auth.userId)
      .eq("is_read", false);

    if (error) return jsonError("Failed to mark notifications read", 500);
    return jsonSuccess({ updated: true });
  }

  demoStore.notifications
    .filter((n) => n.userId === auth.userId)
    .forEach((n) => {
      n.isRead = true;
    });
  return jsonSuccess({ updated: true });
}
