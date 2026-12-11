import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { registerSchema } from "@/lib/validations/schemas";
import { handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoStore } from "@/lib/demo-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = registerSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.email.toLowerCase(),
        password: parsed.password,
        options: {
          data: {
            full_name: parsed.fullName,
            mobile_number: parsed.mobileNumber,
          },
        },
      });

      if (error) {
        const status = error.message.toLowerCase().includes("already") ? 409 : 400;
        return jsonError(error.message, status);
      }

      if (data.user) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: parsed.fullName,
          email: parsed.email.toLowerCase(),
          mobile_number: parsed.mobileNumber,
          graduation_year: parsed.graduationYear,
          education: parsed.education,
        });
        if (profileError) {
          return jsonError("Account created, but profile initialization failed.", 500);
        }
        await supabase.from("user_preferences").upsert({ user_id: data.user.id, language: "en" });
      }

      return jsonSuccess(
        {
          user: data.user ? { id: data.user.id, email: data.user.email } : null,
          requiresEmailConfirmation: !data.session,
        },
        201
      );
    }

    const result = demoStore.registerUser({
      fullName: parsed.fullName,
      email: parsed.email,
      mobileNumber: parsed.mobileNumber,
      password: parsed.password,
      graduationYear: parsed.graduationYear,
      education: parsed.education,
    });

    if (result.error || !result.profile) {
      return jsonError(result.error ?? "Registration failed", 409);
    }

    const cookieStore = await cookies();
    cookieStore.set("bharatjobs_demo_uid", result.profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return jsonSuccess({ user: result.profile, requiresEmailConfirmation: false }, 201);
  } catch (err) {
    return handleValidationError(err);
  }
}
