import { describe, expect, it } from "vitest";
import { DEMO_JOBS, filterAndSortJobs } from "@/lib/demo-data";

describe("Job Search, Filtering, and Sorting", () => {
  it("searches across job title, skills, and city", () => {
    const results = filterAndSortJobs(DEMO_JOBS, { q: "Kotlin" });
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every(
        (j) =>
          j.title.toLowerCase().includes("kotlin") ||
          j.skills.some((s) => s.toLowerCase().includes("kotlin"))
      )
    ).toBe(true);
  });

  it("combines city, employmentType, fresherFriendly, and salary filters", () => {
    const results = filterAndSortJobs(DEMO_JOBS, {
      city: "Tirupati",
      employmentType: "internship",
      fresherFriendly: true,
      minSalary: 2.0,
    });
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every(
        (j) =>
          j.city === "Tirupati" &&
          j.employmentType === "internship" &&
          j.isFresherFriendly &&
          j.salaryMaxLpa >= 2.0
      )
    ).toBe(true);
  });

  it("sorts by highest salary descending", () => {
    const results = filterAndSortJobs(DEMO_JOBS, { sort: "highest_salary" });
    for (let i = 0; i < results.length - 1; i++) {
      expect(results[i].salaryMaxLpa).toBeGreaterThanOrEqual(results[i + 1].salaryMaxLpa);
    }
  });

  it("sorts by latest posted date descending", () => {
    const results = filterAndSortJobs(DEMO_JOBS, { sort: "latest" });
    for (let i = 0; i < results.length - 1; i++) {
      expect(new Date(results[i].postedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(results[i + 1].postedAt).getTime()
      );
    }
  });
});
