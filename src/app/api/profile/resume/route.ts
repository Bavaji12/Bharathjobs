import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file") as File | null;
  if (!file) return jsonError("Resume file is required", 400);

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return jsonError("Only PDF, DOC, and DOCX files are allowed", 422);
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return jsonError("Resume file size must be 5 MB or less", 422);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const path = `${auth.userId}/${Date.now()}_${safeName}`;
    const bytes = await file.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(path, bytes, { contentType: file.type, upsert: true });

    if (uploadError) {
      return jsonError("Failed to upload resume to storage", 500);
    }

    const { data: signed } = await supabase.storage
      .from("resumes")
      .createSignedUrl(path, 60 * 60 * 24 * 30);

    const resumeUrl = signed?.signedUrl ?? path;

    await supabase
      .from("profiles")
      .update({ resume_url: resumeUrl, resume_file_name: safeName })
      .eq("id", auth.userId);

    return jsonSuccess({ resumeUrl, resumeFileName: safeName }, 201);
  }

  const resumeUrl = `/api/profile/resume?file=${encodeURIComponent(safeName)}`;
  demoStore.updateProfile(auth.userId, {
    resumeUrl,
    resumeFileName: safeName,
  });

  return jsonSuccess({ resumeUrl, resumeFileName: safeName }, 201);
}
