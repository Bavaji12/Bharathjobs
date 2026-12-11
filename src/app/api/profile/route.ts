import { NextRequest } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { getAuthenticatedUser, handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validations/schemas";

export async function GET() {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", auth.userId)
      .maybeSingle();

    if (error || !data) return jsonError("Profile not found", 404);
    return jsonSuccess({ ...data, isAdmin: auth.isAdmin });
  }

  const profile = demoStore.getProfile(auth.userId);
  if (!profile) return jsonError("Profile not found", 404);
  return jsonSuccess(profile);
}

export async function PUT(request: NextRequest) {
  const auth = await getAuthenticatedUser();
  if (!auth) return jsonError("Unauthorized", 401);

  try {
    const body = await request.json();
    const parsed = profileUpdateSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase
        .from("profiles")
        .update({
          full_name: parsed.fullName,
          mobile_number: parsed.mobileNumber,
          current_city: parsed.currentCity,
          preferred_locations: parsed.preferredLocations,
          education: parsed.education,
          college_name: parsed.collegeName,
          graduation_year: parsed.graduationYear ?? null,
          skills: parsed.skills,
          experience_level: parsed.experienceLevel,
          preferred_categories: parsed.preferredCategories,
        })
        .eq("id", auth.userId)
        .select()
        .single();

      if (error) return jsonError("Failed to update profile", 500);
      return jsonSuccess(data);
    }

    const updated = demoStore.updateProfile(auth.userId, parsed);
    if (!updated) return jsonError("Profile not found", 404);
    return jsonSuccess(updated);
  } catch (err) {
    return handleValidationError(err);
  }
}
