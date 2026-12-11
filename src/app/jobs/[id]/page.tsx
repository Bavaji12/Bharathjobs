"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { isProfileReadyForApplication } from "@/lib/demo-data";
import { Job } from "@/types";
import {
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Loader2,
  MapPin,
  Share2,
} from "lucide-react";

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, toast, t } = useApp();

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [personalNotes, setPersonalNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);

  const { data: job, isLoading, isError } = useQuery({
    queryKey: ["job", id],
    queryFn: async () => {
      const res = await fetch(`/api/jobs/${id}`);
      if (!res.ok) throw new Error("Job not found");
      const json = await res.json();
      return json.data as Job;
    },
  });

  // Track recently viewed jobs in localStorage for Dashboard
  useEffect(() => {
    if (!job) return;
    const raw = localStorage.getItem("bharatjobs_recent_jobs");
    const list: string[] = raw ? JSON.parse(raw) : [];
    const updated = [job.id, ...list.filter((jid) => jid !== job.id)].slice(0, 6);
    localStorage.setItem("bharatjobs_recent_jobs", JSON.stringify(updated));
  }, [job]);

  const { data: isSaved = false } = useQuery({
    queryKey: ["job-saved", id, user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/saved-jobs");
      if (!res.ok) return false;
      const json = await res.json();
      return (json.data ?? []).some((s: { jobId?: string; job_id?: string }) => (s.jobId ?? s.job_id) === id);
    },
  });

  const { data: hasApplied = false } = useQuery({
    queryKey: ["job-applied", id, user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/applications");
      if (!res.ok) return false;
      const json = await res.json();
      return (json.data ?? []).some((a: { jobId?: string; job_id?: string }) => (a.jobId ?? a.job_id) === id);
    },
  });

  const handleToggleSave = async () => {
    if (!user) {
      toast("Please sign in to save jobs", "info");
      router.push(`/login?redirect=/jobs/${id}`);
      return;
    }
    const res = isSaved
      ? await fetch(`/api/saved-jobs/${id}`, { method: "DELETE" })
      : await fetch("/api/saved-jobs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId: id }),
        });

    if (res.ok) {
      toast(isSaved ? "Removed from saved jobs" : "Job saved!", "success");
      queryClient.invalidateQueries({ queryKey: ["job-saved", id] });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: job?.title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      toast("Job link copied to clipboard", "success");
    }
  };

  const handleApplyClick = () => {
    if (!user) {
      toast("Please sign in to apply", "info");
      router.push(`/login?redirect=/jobs/${id}`);
      return;
    }
    if (!isProfileReadyForApplication(user)) {
      toast("Please add your education and skills in your profile before applying.", "error");
      router.push("/profile");
      return;
    }
    setShowApplyModal(true);
  };

  const submitApplication = async () => {
    if (!job || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          resumeUrl: user.resumeUrl ?? null,
          resumeFileName: user.resumeFileName ?? null,
          personalNotes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to submit application", "error");
        return;
      }
      setApplySuccess(true);
      setShowApplyModal(false);
      toast("Application submitted successfully!", "success");
      queryClient.invalidateQueries({ queryKey: ["job-applied", id] });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Job not found</h1>
        <Link href="/jobs" className="mt-4 inline-block text-sm font-semibold text-indigo-700 hover:underline">
          ← Back to all jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-700 mb-5">
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {job.isDemo && (
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  Demo Listing
                </span>
              )}
              <span className="rounded bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 capitalize">
                {job.employmentType.replace("_", " ")}
              </span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 capitalize">
                {job.workArrangement.replace("_", "-")}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{job.title}</h1>
            <p className="mt-1.5 flex items-center gap-2 text-base text-slate-700 font-medium">
              <Building2 className="h-4 w-4 text-slate-400" />
              {job.companyName}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium ${
                isSaved ? "border-indigo-300 bg-indigo-50 text-indigo-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-indigo-700" : ""}`} />
              {isSaved ? t.saved : t.saveJob}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Share2 className="h-4 w-4" />
              {t.shareJob}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-100 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-indigo-600" />
            <span>{job.city}, {job.state}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <IndianRupee className="h-4 w-4 text-indigo-600" />
            <span>{job.salaryDisplay}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="h-4 w-4 text-indigo-600" />
            <span>Posted {new Date(job.postedAt).toLocaleDateString("en-IN")}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {hasApplied || applySuccess ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-5 py-2.5 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {t.alreadyApplied} —{" "}
              <Link href="/applications" className="underline">Track Application</Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleApplyClick}
              className="rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-800 transition-colors"
            >
              {t.applyNow}
            </button>
          )}
        </div>

        <hr className="my-8 border-slate-200" />

        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold text-slate-900">Required Skills</h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span key={skill} className="rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-slate-900">Job Description</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{job.description}</p>
          </section>

          {job.responsibilities.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">Responsibilities</h2>
              <ul className="mt-2 list-disc list-inside space-y-1.5 text-sm text-slate-700">
                {job.responsibilities.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          )}

          {job.qualifications.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">Qualifications</h2>
              <ul className="mt-2 list-disc list-inside space-y-1.5 text-sm text-slate-700">
                {job.qualifications.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          )}

          {job.benefits.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-900">Benefits</h2>
              <ul className="mt-2 list-disc list-inside space-y-1.5 text-sm text-slate-700">
                {job.benefits.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* Confirm Application Modal */}
      {showApplyModal && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900">Confirm Application</h2>
            <p className="mt-1 text-sm text-slate-600">
              Applying for <span className="font-semibold">{job.title}</span> at {job.companyName}.
            </p>

            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1 text-slate-700">
              <p><span className="font-semibold">Applicant:</span> {user.fullName}</p>
              <p><span className="font-semibold">Education:</span> {user.education}</p>
              <p><span className="font-semibold">Resume:</span> {user.resumeFileName || "No resume attached (you can upload one in Profile)"}</p>
            </div>

            <div className="mt-4">
              <label htmlFor="notes" className="block text-xs font-semibold text-slate-700">
                Personal Notes (optional)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="e.g. Referred by alumni, follow up next Monday..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowApplyModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={submitApplication}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
