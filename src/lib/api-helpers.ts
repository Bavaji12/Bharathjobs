import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { demoStore } from "@/lib/demo-store";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  isAdmin: boolean;
  mode: "supabase" | "demo";
}

export function jsonSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { success: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export function handleValidationError(err: unknown) {
  if (err instanceof ZodError) {
    const first = err.errors[0]?.message ?? "Validation failed";
    return jsonError(first, 422, err.flatten().fieldErrors);
  }
  return jsonError("Invalid request payload", 400);
}

export async function getAuthenticatedUser(): Promise<AuthenticatedContext | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    return {
      userId: user.id,
      email: user.email ?? "",
      isAdmin: Boolean(adminRow),
      mode: "supabase",
    };
  }

  const cookieStore = await cookies();
  const demoUserId = cookieStore.get("bharatjobs_demo_uid")?.value;
  if (!demoUserId) return null;
  const profile = demoStore.getProfile(demoUserId);
  if (!profile) return null;

  return {
    userId: profile.id,
    email: profile.email,
    isAdmin: Boolean(profile.isAdmin),
    mode: "demo",
  };
}
