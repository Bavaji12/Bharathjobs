import { describe, expect, it } from "vitest";
import { loginSchema, profileUpdateSchema, registerSchema } from "@/lib/validations/schemas";

describe("Authentication & Profile Validation", () => {
  it("rejects invalid email, non-Indian mobile, weak password, and mismatched confirmPassword on registration", () => {
    const result = registerSchema.safeParse({
      fullName: "A",
      email: "not-an-email",
      mobileNumber: "1234567890",
      password: "weak",
      confirmPassword: "different",
      graduationYear: 2026,
      education: "B.Tech",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.fullName).toBeDefined();
      expect(fields.email).toBeDefined();
      expect(fields.mobileNumber).toBeDefined();
      expect(fields.password).toBeDefined();
      expect(fields.confirmPassword).toBeDefined();
    }
  });

  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      fullName: "Kiran Kumar Reddy",
      email: "kiran@example.com",
      mobileNumber: "9876543210",
      password: "StrongPass1",
      confirmPassword: "StrongPass1",
      graduationYear: 2026,
      education: "B.Tech CSE",
    });

    expect(result.success).toBe(true);
  });

  it("validates login email and non-empty password", () => {
    expect(loginSchema.safeParse({ email: "bad", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "ananya@bharatjobs.demo", password: "Seeker@123" }).success).toBe(true);
  });

  it("validates profile update inputs", () => {
    const badProfile = profileUpdateSchema.safeParse({
      fullName: "A",
      mobileNumber: "0123456789",
    });
    expect(badProfile.success).toBe(false);

    const goodProfile = profileUpdateSchema.safeParse({
      fullName: "Ananya Sharma",
      mobileNumber: "9876543210",
      currentCity: "Tirupati",
      preferredLocations: ["Tirupati", "Hyderabad"],
      education: "B.Tech CSE",
      collegeName: "SV University",
      graduationYear: 2026,
      skills: ["TypeScript", "React"],
      experienceLevel: "fresher",
      preferredCategories: ["software-development"],
    });
    expect(goodProfile.success).toBe(true);
  });
});
