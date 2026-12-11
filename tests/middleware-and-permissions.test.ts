import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

vi.mock("@/lib/supabase/config", () => ({
  isSupabaseConfigured: () => false,
}));

describe("Protected Route Middleware & Permissions", () => {
  it("redirects unauthenticated requests to /dashboard and /admin to /login", async () => {
    const dashReq = new NextRequest("http://localhost:3000/dashboard");
    const dashRes = await middleware(dashReq);
    expect(dashRes.status).toBe(307);
    expect(dashRes.headers.get("location")).toContain("/login?redirect=%2Fdashboard");

    const adminReq = new NextRequest("http://localhost:3000/admin");
    const adminRes = await middleware(adminReq);
    expect(adminRes.status).toBe(307);
    expect(adminRes.headers.get("location")).toContain("/login?redirect=%2Fadmin");
  });

  it("allows authenticated requests with demo session cookie through", async () => {
    const req = new NextRequest("http://localhost:3000/dashboard", {
      headers: { cookie: "bharatjobs_demo_uid=demo-seeker-1" },
    });
    const res = await middleware(req);
    expect(res.status).toBe(200);
  });
});
