import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "BharatJobs – Find the Right Job. Closer to Home.",
  description:
    "Hyperlocal job search and application tracking platform for students, fresh graduates, and job seekers across India.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isDemoMode = !isSupabaseConfigured();

  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <AppProviders>
          <Navbar isDemoMode={isDemoMode} />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
