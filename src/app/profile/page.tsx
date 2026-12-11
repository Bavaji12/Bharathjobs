"use client";

import React, { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { calculateProfileCompletion } from "@/lib/demo-data";
import { ExperienceLevel } from "@/types";
import { Download, FileText, Loader2, Upload } from "lucide-react";

export default function ProfilePage() {
  const { user, refreshUser, toast, t } = useApp();

  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [currentCity, setCurrentCity] = useState("");
  const [preferredLocationsText, setPreferredLocationsText] = useState("");
  const [education, setEducation] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>("fresher");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName ?? "");
    setMobileNumber(user.mobileNumber ?? "");
    setCurrentCity(user.currentCity ?? "");
    setPreferredLocationsText((user.preferredLocations ?? []).join(", "));
    setEducation(user.education ?? "");
    setCollegeName(user.collegeName ?? "");
    setGraduationYear(user.graduationYear ? String(user.graduationYear) : "");
    setSkillsText((user.skills ?? []).join(", "));
    setExperienceLevel(user.experienceLevel ?? "fresher");
  }, [user]);

  const completion = calculateProfileCompletion(user);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobileNumber,
          currentCity,
          preferredLocations: preferredLocationsText.split(",").map((s) => s.trim()).filter(Boolean),
          education,
          collegeName,
          graduationYear: graduationYear ? Number(graduationYear) : null,
          skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
          experienceLevel,
          preferredCategories: user?.preferredCategories ?? [],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to update profile", "error");
        return;
      }
      await refreshUser();
      toast("Profile updated successfully!", "success");
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/profile/resume", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to upload resume", "error");
        return;
      }
      await refreshUser();
      toast("Resume uploaded!", "success");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Completion Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <span className="text-sm font-bold text-indigo-700">{completion}% Complete</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-700 transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Resume Upload Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Resume (PDF / DOC / DOCX, max 5 MB)</h2>
        <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm text-slate-700">
            <FileText className="h-5 w-5 text-indigo-600" />
            <span>{user?.resumeFileName || "No resume uploaded yet"}</span>
          </div>

          <div className="flex items-center gap-3">
            {user?.resumeUrl && (
              <a
                href={user.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Download
              </a>
            )}
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 cursor-pointer">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {user?.resumeFileName ? "Replace Resume" : "Upload Resume"}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Mobile Number</label>
            <input
              value={mobileNumber}
              maxLength={10}
              onChange={(e) => setMobileNumber(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Current City</label>
            <input
              value={currentCity}
              onChange={(e) => setCurrentCity(e.target.value)}
              placeholder="e.g. Tirupati"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Preferred Job Locations (comma-separated)</label>
            <input
              value={preferredLocationsText}
              onChange={(e) => setPreferredLocationsText(e.target.value)}
              placeholder="Tirupati, Hyderabad, Bengaluru"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Education</label>
            <input
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. B.Tech CSE"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">College Name</label>
            <input
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Graduation Year</label>
            <input
              type="number"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Skills (comma-separated)</label>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="TypeScript, React, Python, SQL"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Experience Level</label>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="fresher">Fresher</option>
            <option value="0-2_years">0-2 Years</option>
            <option value="2-5_years">2-5 Years</option>
            <option value="5+_years">5+ Years</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.saveChanges}
        </button>
      </form>
    </div>
  );
}
