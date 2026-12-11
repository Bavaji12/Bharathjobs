"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DEMO_CATEGORIES, INDIAN_CITIES } from "@/lib/demo-data";
import { useApp } from "@/components/providers/AppProviders";
import { JobCard } from "@/components/jobs/JobCard";
import { Job, SortOption } from "@/types";
import { Filter, RefreshCw, Search, SlidersHorizontal, X } from "lucide-react";

function JobsSearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { t, user, toast } = useApp();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [employmentType, setEmploymentType] = useState(searchParams.get("employmentType") ?? "");
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get("experienceLevel") ?? "");
  const [workArrangement, setWorkArrangement] = useState(searchParams.get("workArrangement") ?? "");
  const [minSalary, setMinSalary] = useState(searchParams.get("minSalary") ?? "");
  const [maxSalary, setMaxSalary] = useState(searchParams.get("maxSalary") ?? "");
  const [fresherFriendly, setFresherFriendly] = useState(searchParams.get("fresherFriendly") === "true");
  const [internshipOnly, setInternshipOnly] = useState(searchParams.get("internshipOnly") === "true");
  const [sort, setSort] = useState<SortOption>((searchParams.get("sort") as SortOption) || "latest");
  const [page, setPage] = useState(Number(searchParams.get("page") ?? "1"));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync filters to URL query parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    if (employmentType) params.set("employmentType", employmentType);
    if (experienceLevel) params.set("experienceLevel", experienceLevel);
    if (workArrangement) params.set("workArrangement", workArrangement);
    if (minSalary) params.set("minSalary", minSalary);
    if (maxSalary) params.set("maxSalary", maxSalary);
    if (fresherFriendly) params.set("fresherFriendly", "true");
    if (internshipOnly) params.set("internshipOnly", "true");
    if (sort !== "latest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    const qs = params.toString();
    router.replace(qs ? `/jobs?${qs}` : "/jobs", { scroll: false });
  }, [q, city, category, employmentType, experienceLevel, workArrangement, minSalary, maxSalary, fresherFriendly, internshipOnly, sort, page, router]);

  const queryKey = [
    "jobs",
    { q, city, category, employmentType, experienceLevel, workArrangement, minSalary, maxSalary, fresherFriendly, internshipOnly, sort, page },
  ];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (city) params.set("city", city);
      if (category) params.set("category", category);
      if (employmentType) params.set("employmentType", employmentType);
      if (experienceLevel) params.set("experienceLevel", experienceLevel);
      if (workArrangement) params.set("workArrangement", workArrangement);
      if (minSalary) params.set("minSalary", minSalary);
      if (maxSalary) params.set("maxSalary", maxSalary);
      if (fresherFriendly) params.set("fresherFriendly", "true");
      if (internshipOnly) params.set("internshipOnly", "true");
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch jobs");
      const json = await res.json();
      return json.data as { items: Job[]; total: number; page: number; limit: number };
    },
  });

  const { data: savedIds = new Set<string>() } = useQuery({
    queryKey: ["saved-job-ids", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/saved-jobs");
      if (!res.ok) return new Set<string>();
      const json = await res.json();
      return new Set<string>((json.data ?? []).map((s: { jobId?: string; job_id?: string }) => s.jobId ?? s.job_id ?? ""));
    },
  });

  const { data: appliedIds = new Set<string>() } = useQuery({
    queryKey: ["applied-job-ids", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/applications");
      if (!res.ok) return new Set<string>();
      const json = await res.json();
      return new Set<string>((json.data ?? []).map((a: { jobId?: string; job_id?: string }) => a.jobId ?? a.job_id ?? ""));
    },
  });

  const handleToggleSave = async (jobId: string) => {
    if (!user) {
      toast("Please sign in to save jobs", "info");
      router.push("/login?redirect=/jobs");
      return;
    }
    const isSaved = savedIds.has(jobId);
    const res = isSaved
      ? await fetch(`/api/saved-jobs/${jobId}`, { method: "DELETE" })
      : await fetch("/api/saved-jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId }),
        });

    if (res.ok) {
      toast(isSaved ? "Removed from saved jobs" : "Job saved!", "success");
      queryClient.invalidateQueries({ queryKey: ["saved-job-ids"] });
    }
  };

  const clearAll = () => {
    setQ("");
    setCity("");
    setCategory("");
    setEmploymentType("");
    setExperienceLevel("");
    setWorkArrangement("");
    setMinSalary("");
    setMaxSalary("");
    setFresherFriendly(false);
    setInternshipOnly(false);
    setSort("latest");
    setPage(1);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  const filterSidebar = (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <Filter className="h-4 w-4 text-indigo-700" />
          {t.filters}
        </h2>
        <button type="button" onClick={clearAll} className="text-xs font-medium text-indigo-700 hover:underline">
          {t.clearFilters}
        </button>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
        <select
          value={city}
          onChange={(e) => { setCity(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Cities</option>
          {INDIAN_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {DEMO_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Employment Type</label>
        <select
          value={employmentType}
          onChange={(e) => { setEmploymentType(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Types</option>
          <option value="full_time">Full-Time</option>
          <option value="internship">Internship</option>
          <option value="part_time">Part-Time</option>
          <option value="contract">Contract</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Experience Level</label>
        <select
          value={experienceLevel}
          onChange={(e) => { setExperienceLevel(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Any Experience</option>
          <option value="fresher">Fresher</option>
          <option value="0-2_years">0-2 Years</option>
          <option value="2-5_years">2-5 Years</option>
          <option value="5+_years">5+ Years</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work Arrangement</label>
        <select
          value={workArrangement}
          onChange={(e) => { setWorkArrangement(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Any</option>
          <option value="on_site">On-site</option>
          <option value="hybrid">Hybrid</option>
          <option value="remote">Remote</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Min LPA</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={minSalary}
            onChange={(e) => { setMinSalary(e.target.value); setPage(1); }}
            placeholder="0"
            className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Max LPA</label>
          <input
            type="number"
            min="0"
            step="0.5"
            value={maxSalary}
            onChange={(e) => { setMaxSalary(e.target.value); setPage(1); }}
            placeholder="20"
            className="w-full rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={fresherFriendly}
            onChange={(e) => { setFresherFriendly(e.target.checked); setPage(1); }}
            className="rounded border-slate-300 text-indigo-700"
          />
          Fresher-friendly jobs
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={internshipOnly}
            onChange={(e) => { setInternshipOnly(e.target.checked); setPage(1); }}
            className="rounded border-slate-300 text-indigo-700"
          />
          Internship opportunities
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Search & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-2xl">
          <Search className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder={t.searchPlaceholder}
            aria-label="Search jobs"
            className="w-full rounded-xl border border-slate-300 bg-white pl-11 pr-10 py-2.5 text-sm shadow-sm focus:border-indigo-600 focus:outline-none"
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t.filters}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-xs font-medium text-slate-500">{t.sortBy}:</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              <option value="latest">{t.sortLatest}</option>
              <option value="highest_salary">{t.sortSalary}</option>
              <option value="relevant">{t.sortRelevant}</option>
            </select>
          </div>
        </div>
      </div>

      {mobileFiltersOpen && <div className="lg:hidden mb-6">{filterSidebar}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="hidden lg:block">{filterSidebar}</aside>

        <section className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-52 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse">
                  <div className="h-5 w-2/3 bg-slate-200 rounded" />
                  <div className="mt-3 h-4 w-1/2 bg-slate-100 rounded" />
                  <div className="mt-6 h-16 bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
              <p className="font-semibold text-red-800">Could not load job listings.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              >
                <RefreshCw className="h-4 w-4" />
                {t.retry}
              </button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-lg font-semibold text-slate-900">{t.noJobsFound}</p>
              <p className="mt-1 text-sm text-slate-500">Try adjusting your search keywords or clearing filters.</p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-600">
                Showing <span className="font-semibold text-slate-900">{data.items.length}</span> of{" "}
                <span className="font-semibold text-slate-900">{data.total}</span> opportunities
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.items.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSaved={savedIds.has(job.id)}
                    isApplied={appliedIds.has(job.id)}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading jobs...</div>}>
      <JobsSearchContent />
    </Suspense>
  );
}
