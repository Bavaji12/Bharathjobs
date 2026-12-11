"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApplicationStatus, JobApplication } from "@/types";
import { FileText, Search } from "lucide-react";

const STATUS_FILTERS: { value: ApplicationStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "applied", label: "Applied" },
  { value: "under_review", label: "Under Review" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "interview_scheduled", label: "Interview Scheduled" },
  { value: "selected", label: "Selected" },
  { value: "rejected", label: "Rejected" },
];

export default function ApplicationsPage() {
  const { user, toast } = useApp();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "">("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["applications", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/applications");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as JobApplication[];
    },
  });

  const filtered = applications.filter((app) => {
    const matchesStatus = !statusFilter || app.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (app.job?.title ?? "").toLowerCase().includes(q) ||
      (app.job?.companyName ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const saveNotes = async (appId: string) => {
    const res = await fetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ personalNotes: notesDraft }),
    });
    if (!res.ok) {
      const json = await res.json();
      toast(json.error || "Failed to update notes", "error");
      return;
    }
    toast("Personal notes saved", "success");
    setEditingId(null);
    queryClient.invalidateQueries({ queryKey: ["applications"] });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
      <p className="mt-1 text-sm text-slate-600">
        Track your application progress and add personal notes. Official statuses are updated by administrators.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by job title or company..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-colors ${
                statusFilter === s.value
                  ? "bg-indigo-700 text-white border-indigo-700"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="mt-8 space-y-4">
          <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          <div className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-lg font-semibold text-slate-900">No applications found</p>
          <p className="mt-1 text-sm text-slate-500">Start exploring local jobs and submit your first application.</p>
          <Link
            href="/jobs"
            className="mt-4 inline-block rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filtered.map((app) => (
            <div key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Link href={`/jobs/${app.jobId}`} className="text-lg font-semibold text-slate-900 hover:text-indigo-700">
                    {app.job?.title ?? "Job Listing"}
                  </Link>
                  <p className="text-sm text-slate-600">
                    {app.job?.companyName} • {app.job?.city}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                <span>Applied: {new Date(app.appliedAt).toLocaleDateString("en-IN")}</span>
                <span>Updated: {new Date(app.updatedAt).toLocaleDateString("en-IN")}</span>
                {app.resumeFileName && (
                  <span className="inline-flex items-center gap-1 text-slate-700">
                    <FileText className="h-3.5 w-3.5 text-indigo-600" />
                    {app.resumeFileName}
                  </span>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                {editingId === app.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 p-2.5 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveNotes(app.id)}
                        className="rounded-lg bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        Save Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-slate-600">
                      <span className="font-medium text-slate-800">Personal Notes:</span>{" "}
                      {app.personalNotes || "No notes added."}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(app.id);
                        setNotesDraft(app.personalNotes ?? "");
                      }}
                      className="text-xs font-semibold text-indigo-700 hover:underline shrink-0"
                    >
                      Edit Notes
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
