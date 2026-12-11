"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { JobCard } from "@/components/jobs/JobCard";
import { Job, JobApplication } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Bookmark, Briefcase, CalendarCheck, Clock, Search, User } from "lucide-react";

export default function DashboardPage() {
  const { user, t } = useApp();
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem("bharatjobs_recent_jobs");
    if (raw) {
      setRecentIds(JSON.parse(raw));
    }
  }, []);

  const { data: applications = [] } = useQuery({
    queryKey: ["applications", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/applications");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as JobApplication[];
    },
  });

  const { data: savedJobs = [] } = useQuery({
    queryKey: ["saved-jobs", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/saved-jobs");
      if (!res.ok) return [];
      const json = await res.json();
      return json.data ?? [];
    },
  });

  const { data: jobsData } = useQuery({
    queryKey: ["dashboard-jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs?limit=25");
      if (!res.ok) return { items: [] as Job[] };
      const json = await res.json();
      return json.data as { items: Job[] };
    },
  });

  const allJobs = jobsData?.items ?? [];
  const underReviewCount = applications.filter((a) => a.status === "under_review").length;
  const interviewsCount = applications.filter((a) => a.status === "interview_scheduled").length;

  const statusChartData = [
    { name: "Applied", count: applications.filter((a) => a.status === "applied").length },
    { name: "Review", count: underReviewCount },
    { name: "Shortlisted", count: applications.filter((a) => a.status === "shortlisted").length },
    { name: "Interview", count: interviewsCount },
    { name: "Selected", count: applications.filter((a) => a.status === "selected").length },
    { name: "Rejected", count: applications.filter((a) => a.status === "rejected").length },
  ];

  const recentlyViewedJobs = recentIds
    .map((id) => allJobs.find((j) => j.id === id))
    .filter((j): j is Job => Boolean(j))
    .slice(0, 3);

  const recommendedJobs = allJobs
    .filter((j) => {
      if (!user) return true;
      const matchesCity = user.preferredLocations?.some(
        (loc) => loc.toLowerCase() === j.city.toLowerCase()
      );
      const matchesSkill = user.skills?.some((s) =>
        j.skills.some((js) => js.toLowerCase() === s.toLowerCase())
      );
      return matchesCity || matchesSkill;
    })
    .slice(0, 3);

  const latestJobs = allJobs.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t.welcomeBack}, {user?.fullName ?? "Job Seeker"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Here is your hyperlocal job search overview and application tracker.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            <Search className="h-4 w-4" />
            {t.navJobs}
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <User className="h-4 w-4" />
            {t.navProfile}
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Briefcase className="h-5 w-5 text-indigo-700" />} label={t.totalApplications} value={applications.length} />
        <StatCard icon={<Bookmark className="h-5 w-5 text-indigo-700" />} label={t.savedJobs} value={savedJobs.length} />
        <StatCard icon={<Clock className="h-5 w-5 text-amber-600" />} label={t.underReview} value={underReviewCount} />
        <StatCard icon={<CalendarCheck className="h-5 w-5 text-emerald-600" />} label={t.interviewsScheduled} value={interviewsCount} />
      </div>

      {/* Application Status Summary Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Application Status Summary</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4338ca" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommended Jobs */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-900">Recommended for You</h2>
          <Link href="/jobs" className="text-sm font-semibold text-indigo-700 hover:underline">
            Explore all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>

      {/* Recently Viewed Jobs */}
      {recentlyViewedJobs.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recently Viewed Jobs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentlyViewedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Job Listings */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Latest Job Listings</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {latestJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
    </div>
  );
}
