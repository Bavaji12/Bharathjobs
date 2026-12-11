import Link from "next/link";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <Briefcase className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-slate-900">BharatJobs</p>
              <p className="text-xs text-slate-500">Find the Right Job. Closer to Home.</p>
            </div>
          </div>

          <nav className="flex flex-wrap gap-6 text-sm text-slate-600" aria-label="Footer">
            <Link href="/about" className="hover:text-indigo-700">About</Link>
            <Link href="/contact" className="hover:text-indigo-700">Contact</Link>
            <Link href="/privacy" className="hover:text-indigo-700">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-indigo-700">Terms</Link>
          </nav>
        </div>
        <p className="mt-6 text-xs text-slate-400">
          © {new Date().getFullYear()} BharatJobs. Built for students, fresh graduates, and job seekers across India.
        </p>
      </div>
    </footer>
  );
}
