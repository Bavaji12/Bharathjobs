"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_CATEGORIES, DEMO_COMPANIES, DEMO_JOBS, INDIAN_CITIES } from "@/lib/demo-data";
import { JobCard } from "@/components/jobs/JobCard";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const { t, user } = useApp();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const featuredJobs = DEMO_JOBS.filter((j) => j.isFeatured).slice(0, 6);
  const actualStats = [
    { label: "Active Demo Listings", value: DEMO_JOBS.length.toString() },
    { label: "Indian Cities Covered", value: new Set(DEMO_JOBS.map((j) => j.city)).size.toString() },
    { label: "Job Categories", value: DEMO_CATEGORIES.length.toString() },
    { label: "Demo Employers", value: DEMO_COMPANIES.length.toString() },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city) params.set("city", city);
    router.push(`/jobs?${params.toString()}`);
  };

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-indigo-900 to-indigo-800 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-800/80 border border-indigo-600/50 px-3.5 py-1 text-xs font-medium text-indigo-100">
              <Sparkles className="h-3.5 w-3.5" />
              Hyperlocal Careers Across Tier-2 &amp; Tier-3 India
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {t.heroTitle}
            </h1>
            <p className="mt-4 text-lg text-indigo-100/90 max-w-2xl">
              {t.heroSubtitle}
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 rounded-2xl bg-white p-2.5 shadow-xl flex flex-col md:flex-row gap-2.5 max-w-4xl"
          >
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <Search className="h-5 w-5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label="Search jobs by title, skills, or company"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 md:w-52">
              <MapPin className="h-5 w-5 text-indigo-600 shrink-0" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="w-full bg-transparent text-sm text-slate-900 focus:outline-none"
              >
                <option value="">All Cities</option>
                {INDIAN_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-800 transition-colors shrink-0"
            >
              {t.browseJobs}
            </button>
          </form>

          {/* Real Data Statistics */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl">
            {actualStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-4 py-3"
              >
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-indigo-100/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">{t.popularCategories}</h2>
          <Link href="/jobs" className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1">
            {t.browseJobs} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {DEMO_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/jobs?category=${cat.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300 hover:shadow-sm transition-all"
            >
              <p className="font-semibold text-slate-900 text-sm">{cat.name}</p>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">{t.featuredJobs}</h2>
          <Link href="/jobs" className="text-sm font-semibold text-indigo-700 hover:text-indigo-900">
            View all {DEMO_JOBS.length} jobs →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>

      {/* How BharatJobs Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-slate-900 text-center">{t.howItWorks}</h2>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Create Your Profile",
              desc: "Add your education, skills, preferred cities, and upload your resume once.",
            },
            {
              step: "02",
              title: "Discover Nearby Roles",
              desc: "Filter by city, fresher-friendly, internship, work arrangement, and salary.",
            },
            {
              step: "03",
              title: "Apply & Track Live",
              desc: "Submit applications in one click and track status updates in your dashboard.",
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits & CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-indigo-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold">{t.benefitsTitle}</h2>
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-indigo-100">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Tier-2 &amp; Tier-3 city focus</li>
              <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Row-level data privacy</li>
              <li className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-400" /> Real-time application tracking</li>
              <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-emerald-400" /> 5 Indian regional languages</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={user ? "/dashboard" : "/register"}
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-900 hover:bg-indigo-50 transition-colors"
            >
              {user ? t.navDashboard : t.signUp}
            </Link>
            <Link
              href="/jobs"
              className="rounded-xl border border-indigo-400 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-800 transition-colors"
            >
              {t.browseJobs}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
