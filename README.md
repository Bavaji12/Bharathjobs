live lnk: https://bharathjobs-lecpss0gg-bavaji12.vercel.app/
# BharatJobs – Hyperlocal Job Search & Application Tracking Web Application

**Find the Right Job. Closer to Home.**

BharatJobs is a full-stack Next.js (App Router) + TypeScript + Tailwind CSS + Supabase web application built for students, fresh graduates, and job seekers across Tier-2 and Tier-3 cities in India.

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, React Hook Form, Zod, TanStack Query, Recharts
- **Backend**: Next.js REST API Route Handlers (`/api/**`) with Zod validation & server-side auth/role enforcement
- **Database & Auth**: Supabase PostgreSQL, Supabase Auth, Row Level Security (RLS), Supabase Storage (`resumes`, `avatars`)
- **Testing & Quality**: Vitest, Testing Library, Playwright, ESLint, Prettier

---

## Features

- **Public Landing Page**: Hero search bar, category quick links, featured jobs, how-it-works, real data-driven stats, and footer pages.
- **Authentication**: Registration (with Indian mobile `^[6-9]\d{9}$` & strong password validation), Login, Forgot Password, Reset Password, Logout, and protected route middleware.
- **User Dashboard**: Personalized welcome, application/saved/review/interview stats, Recharts application status summary chart, recently viewed jobs, recommended jobs, and latest listings.
- **Job Search & Discovery**: URL-synced search & filters (city, category, employment type, experience level, work arrangement, min/max salary, fresher-friendly, internship-only), sorting (latest, highest salary, relevance), pagination, skeletons, empty & retry states.
- **Job Details & Application Workflow**: Auth & profile completeness checks, confirmation modal with resume attachment & personal notes, duplicate application prevention, and notification creation.
- **My Applications & Saved Jobs**: Status filters, search, personal notes editor (seekers cannot alter official status), and saved jobs management.
- **Profile & Resume Upload**: Profile completion percentage, edit profile, PDF/DOC/DOCX upload (max 5 MB) to Supabase Storage.
- **Notifications Center**: Read/unread states, mark as read, mark all as read.
- **Protected Admin Console (`/admin`)**: Server-verified admin access (no public admin registration), job creation/deletion, official application status updates, and user/job/application stats.
- **Regional Language Support**: English, Hindi (हिन्दी), Telugu (తెలుగు), Tamil (தமிழ்), and Kannada (ಕನ್ನಡ).

---

## Database Setup (Supabase)

1. Create a Supabase project and run the SQL migrations in order:
   - `supabase/migrations/001_initial_schema.sql` (9 normalized tables: `profiles`, `admin_users`, `companies`, `job_categories`, `jobs`, `applications`, `saved_jobs`, `notifications`, `user_preferences`, plus RLS policies and Storage buckets)
   - `supabase/migrations/002_seed_demo_data.sql` (demo categories & companies)
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code.
   - When Supabase env vars are not configured, BharatJobs runs in **Demo Mode** with 22 clearly labeled demo job listings and demo accounts (`ananya@bharatjobs.demo` / `Seeker@123`, `admin@bharatjobs.demo` / `Admin@123`).

---

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Running Tests & Build

```bash
npm test          # Vitest unit & permission tests
npm run build     # Next.js production build
npm run lint      # ESLint check
npm run test:e2e  # Playwright end-to-end tests (with app running)
```
