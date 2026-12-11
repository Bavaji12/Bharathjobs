"use client";

import React from "react";
import Link from "next/link";
import { Job } from "@/types";
import { Bookmark, Building2, Clock, IndianRupee, MapPin } from "lucide-react";

interface JobCardProps {
  job: Job;
  isSaved?: boolean;
  isApplied?: boolean;
  onToggleSave?: (jobId: string) => void;
}

export function JobCard({ job, isSaved = false, isApplied = false, onToggleSave }: JobCardProps) {
  const initial = job.companyName.trim().charAt(0).toUpperCase() || "B";
  const daysAgo = Math.max(
    1,
    Math.floor((Date.now() - new Date(job.postedAt).getTime()) / 86_400_000)
  );

  return (
    <article className="group relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-bold text-lg border border-indigo-100">
            {initial}
          </div>
          <div className="min-w-0">
            <Link
              href={`/jobs/${job.id}`}
              className="block text-base font-semibold text-slate-900 group-hover:text-indigo-700 truncate"
            >
              {job.title}
            </Link>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{job.companyName}</span>
            </div>
          </div>
        </div>

        {onToggleSave && (
          <button
            type="button"
            aria-label={isSaved ? "Remove from saved jobs" : "Save job"}
            onClick={() => onToggleSave(job.id)}
            className={`rounded-lg p-2 transition-colors ${
              isSaved
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            }`}
          >
            <Bookmark className={`h-5 w-5 ${isSaved ? "fill-indigo-700" : ""}`} />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-indigo-600" />
          {job.city}, {job.state}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
          <IndianRupee className="h-3.5 w-3.5 text-indigo-600" />
          {job.salaryDisplay.replace("₹", "")}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <Clock className="h-3.5 w-3.5" />
          {daysAgo}d ago
        </span>
      </div>

      <div className="mt-3.5 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 capitalize">
          {job.employmentType.replace("_", " ")}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 capitalize">
          {job.workArrangement.replace("_", "-")}
        </span>
        {job.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          {job.isDemo && (
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              Demo Listing
            </span>
          )}
          {isApplied && (
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Applied
            </span>
          )}
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
        >
          View Details →
        </Link>
      </div>
    </article>
  );
}
