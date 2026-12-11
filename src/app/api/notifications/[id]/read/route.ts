import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function PATCH(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const { id } = await params;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", auth.userId)
      .select()
      .maybeSingle();

    if (error || !data) return jsonError("Notification not found", 404);
    return jsonSuccess(data);
  }

  const notif = demoStore.notifications.find(
    (n) => n.id === id && n.userId === auth.userId
  );
  if (!notif) return jsonError("Notification not found", 404);
  notif.isRead = true;
  return jsonSuccess(notif);
}
