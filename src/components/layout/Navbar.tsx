"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProviders";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/translations";
import { AppLanguage } from "@/types";
import {
  Briefcase,
  Bell,
  Bookmark,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

export function Navbar({ isDemoMode = true }: { isDemoMode?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, language, setLanguage, user, logout, toast } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast("Signed out successfully", "success");
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href: string) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname === href || pathname.startsWith(href + "/")
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {isDemoMode && (
        <div className="bg-indigo-900 text-indigo-50 text-xs text-center py-1.5 px-4">
          {t.demoModeBanner}
        </div>
      )}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-700">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 text-white">
                <Briefcase className="h-5 w-5" />
              </span>
              <span>{t.brandName}</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              <Link href="/jobs" className={navLinkClass("/jobs")}>
                {t.navJobs}
              </Link>
              {user && (
                <>
                  <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                    <LayoutDashboard className="h-4 w-4" />
                    {t.navDashboard}
                  </Link>
                  <Link href="/applications" className={navLinkClass("/applications")}>
                    {t.navApplications}
                  </Link>
                  <Link href="/saved-jobs" className={navLinkClass("/saved-jobs")}>
                    <Bookmark className="h-4 w-4" />
                    {t.navSaved}
                  </Link>
                  {user.isAdmin && (
                    <Link href="/admin" className={navLinkClass("/admin")}>
                      <ShieldCheck className="h-4 w-4" />
                      {t.navAdmin}
                    </Link>
                  )}
                </>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {/* Language Selector */}
            <div className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 bg-slate-50">
              <Globe className="h-4 w-4 text-slate-500" />
              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {user ? (
              <>
                <Link
                  href="/notifications"
                  aria-label={t.navNotifications}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Bell className="h-5 w-5" />
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-4 w-4 text-indigo-600" />
                  <span className="max-w-[120px] truncate">{user.fullName.split(" ")[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t.signOut}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden lg:inline">{t.signOut}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-700"
                >
                  {t.signIn}
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 transition-colors"
                >
                  {t.signUp}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 py-4 space-y-2">
            <Link href="/jobs" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
              {t.navJobs}
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.navDashboard}
                </Link>
                <Link href="/applications" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.navApplications}
                </Link>
                <Link href="/saved-jobs" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.navSaved}
                </Link>
                <Link href="/notifications" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.navNotifications}
                </Link>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100">
                  {t.navProfile}
                </Link>
                {user.isAdmin && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-medium text-indigo-700 hover:bg-indigo-50">
                    {t.navAdmin}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  {t.signOut}
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-lg border border-slate-300 py-2 text-sm font-medium">
                  {t.signIn}
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center rounded-lg bg-indigo-700 py-2 text-sm font-semibold text-white">
                  {t.signUp}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
