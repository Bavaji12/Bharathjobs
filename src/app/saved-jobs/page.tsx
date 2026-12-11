"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { JobCard } from "@/components/jobs/JobCard";
import { SavedJob } from "@/types";
import { Search } from "lucide-react";

export default function SavedJobsPage() {
  const { user, toast } = useApp();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: savedJobs = [], isLoading } = useQuery({
    queryKey: ["saved-jobs", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/saved-jobs");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as SavedJob[];
    },
  });

  const handleRemove = async (jobId: string) => {
    const res = await fetch(`/api/saved-jobs/${jobId}`, { method: "DELETE" });
    if (res.ok) {
      toast("Removed from saved jobs", "success");
      queryClient.invalidateQueries({ queryKey: ["saved-jobs"] });
    }
  };

  const filtered = savedJobs.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.job.title.toLowerCase().includes(q) ||
      item.job.companyName.toLowerCase().includes(q) ||
      item.job.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Jobs</h1>
          <p className="mt-1 text-sm text-slate-600">Review your bookmarked opportunities and apply directly.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved jobs..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-900">No saved jobs yet</p>
          <p className="mt-1 text-sm text-slate-500">Bookmark jobs while browsing to access them quickly here.</p>
          <Link
            href="/jobs"
            className="mt-4 inline-block rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <JobCard
              key={item.id}
              job={item.job}
              isSaved
              onToggleSave={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
