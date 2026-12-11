import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { loginSchema } from "@/lib/validations/schemas";
import { handleValidationError, jsonError, jsonSuccess } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { demoStore } from "@/lib/demo-store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.parse(body);

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.email.toLowerCase(),
        password: parsed.password,
      });

      if (error || !data.user) {
        return jsonError("Invalid email or password", 401);
      }

      return jsonSuccess({ user: { id: data.user.id, email: data.user.email } });
    }

    const profile = demoStore.authenticate(parsed.email, parsed.password);
    if (!profile) {
      return jsonError("Invalid email or password", 401);
    }

    const cookieStore = await cookies();
    cookieStore.set("bharatjobs_demo_uid", profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return jsonSuccess({ user: profile });
  } catch (err) {
    return handleValidationError(err);
  }
}
