"use client";

import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ApplicationStatus, Company, Job, JobApplication, JobCategory } from "@/types";
import { Plus, ShieldAlert, Trash2 } from "lucide-react";

const ALL_STATUSES: ApplicationStatus[] = [
  "applied",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "selected",
  "rejected",
];

export default function AdminDashboardPage() {
  const { user, toast } = useApp();
  const queryClient = useQueryClient();

  const [showCreateJob, setShowCreateJob] = useState(false);
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("Tirupati");
  const [stateName, setStateName] = useState("Andhra Pradesh");
  const [companyId, setCompanyId] = useState("comp-1");
  const [categoryId, setCategoryId] = useState("cat-1");
  const [salaryDisplay, setSalaryDisplay] = useState("₹4.0 - ₹6.0 LPA");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("TypeScript, React, SQL");

  const { data: stats, isError: statsForbidden } = useQuery({
    queryKey: ["admin-stats"],
    enabled: Boolean(user),
    retry: false,
    queryFn: async () => {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Forbidden");
      const json = await res.json();
      return json.data as {
        totalUsers: number;
        totalJobs: number;
        totalApplications: number;
        companies: Company[];
        categories: JobCategory[];
      };
    },
  });

  const { data: jobsData } = useQuery({
    queryKey: ["admin-jobs"],
    enabled: Boolean(stats),
    queryFn: async () => {
      const res = await fetch("/api/jobs?limit=50");
      const json = await res.json();
      return (json.data?.items ?? []) as Job[];
    },
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["admin-applications"],
    enabled: Boolean(stats),
    queryFn: async () => {
      const res = await fetch("/api/applications");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as JobApplication[];
    },
  });

  if (statsForbidden || (user && !user.isAdmin)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-600" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Access Denied (403)</h1>
        <p className="mt-2 text-sm text-slate-600">
          Only authorized administrators can access the BharatJobs Admin Console.
        </p>
      </div>
    );
  }

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        companyId,
        categoryId,
        city,
        state: stateName,
        salaryMinLpa: 4.0,
        salaryMaxLpa: 6.0,
        salaryDisplay,
        employmentType: "full_time",
        experienceLevel: "fresher",
        workArrangement: "on_site",
        isFresherFriendly: true,
        skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
        description,
        status: "published",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast(json.error || "Failed to create job", "error");
      return;
    }
    toast("Job listing created!", "success");
    setShowCreateJob(false);
    setTitle("");
    setDescription("");
    queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const handleDeleteJob = async (jobId: string) => {
    const res = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
    if (res.ok) {
      toast("Job deleted", "success");
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    }
  };

  const handleStatusChange = async (appId: string, status: ApplicationStatus) => {
    const res = await fetch(`/api/applications/${appId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast(`Status updated to ${status.replace("_", " ")}`, "success");
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    } else {
      const json = await res.json();
      toast(json.error || "Failed to update status", "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Console</h1>
          <p className="text-sm text-slate-600">Server-verified administration for jobs, applications, and analytics.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateJob((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          <Plus className="h-4 w-4" />
          Create Job Listing
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-2xl font-bold text-slate-900">{stats.totalUsers}</p>
            <p className="text-xs text-slate-500">Registered Users</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-2xl font-bold text-slate-900">{stats.totalJobs}</p>
            <p className="text-xs text-slate-500">Active Job Listings</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-2xl font-bold text-slate-900">{stats.totalApplications}</p>
            <p className="text-xs text-slate-500">Total Applications</p>
          </div>
        </div>
      )}

      {/* Create Job Form */}
      {showCreateJob && stats && (
        <form onSubmit={handleCreateJob} className="rounded-2xl border border-indigo-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">New Job Listing</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job Title (e.g. Junior Kotlin Developer)"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              required
              value={salaryDisplay}
              onChange={(e) => setSalaryDisplay(e.target.value)}
              placeholder="Salary Display (e.g. ₹4.0 - ₹6.0 LPA)"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              {stats.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              {stats.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <input
              required
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="State"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <input
            required
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Skills (comma-separated)"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Job description (min 20 chars)..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="rounded-xl bg-indigo-700 px-5 py-2 text-sm font-semibold text-white">
              Publish Job
            </button>
            <button type="button" onClick={() => setShowCreateJob(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Applications Management */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Manage Applications</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-500">No applications submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                <div>
                  <p className="font-semibold text-slate-900">{app.job?.title ?? app.jobId}</p>
                  <p className="text-xs text-slate-500">Applicant ID: {app.userId} • Applied {new Date(app.appliedAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={app.status} />
                  <select
                    aria-label="Update application status"
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>{st.replace("_", " ")}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Jobs Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Job Listings</h2>
        <div className="divide-y divide-slate-100">
          {(jobsData ?? []).map((job) => (
            <div key={job.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900 text-sm">{job.title}</p>
                <p className="text-xs text-slate-500">{job.companyName} • {job.city} • {job.salaryDisplay}</p>
              </div>
              <button
                type="button"
                aria-label={`Delete ${job.title}`}
                onClick={() => handleDeleteJob(job.id)}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
