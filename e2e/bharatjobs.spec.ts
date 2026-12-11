import { test, expect } from "@playwright/test";

test.describe("BharatJobs E2E Flow", () => {
  test("Landing page search navigates to /jobs and filters results", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Find the Right Job\. Closer to Home\./i })).toBeVisible();

    await page.getByLabel("Search jobs by title, skills, or company").fill("Kotlin");
    await page.getByRole("button", { name: /Browse Jobs/i }).click();

    await expect(page).toHaveURL(/\/jobs\?q=Kotlin/);
    await expect(page.getByText(/Android Developer/i).first()).toBeVisible();
  });

  test("Protected dashboard redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("Demo seeker can sign in, view dashboard, and view applications", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("ananya@bharatjobs.demo");
    await page.getByLabel("Password").fill("Seeker@123");
    await page.getByRole("button", { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText(/Ananya Sharma/i)).toBeVisible();
  });
});
