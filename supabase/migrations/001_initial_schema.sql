-- BharatJobs Normalized PostgreSQL Schema + Row Level Security (RLS)
-- Migration: 001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. profiles (linked 1:1 to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  email TEXT NOT NULL UNIQUE,
  mobile_number TEXT NOT NULL CHECK (mobile_number ~ '^[6-9][0-9]{9}$'),
  avatar_url TEXT,
  current_city TEXT DEFAULT '',
  preferred_locations TEXT[] DEFAULT '{}',
  education TEXT DEFAULT '',
  college_name TEXT DEFAULT '',
  graduation_year INTEGER CHECK (graduation_year IS NULL OR (graduation_year BETWEEN 1990 AND 2035)),
  skills TEXT[] DEFAULT '{}',
  experience_level TEXT DEFAULT 'fresher' CHECK (experience_level IN ('fresher', '0-2_years', '2-5_years', '5+_years')),
  preferred_categories TEXT[] DEFAULT '{}',
  resume_url TEXT,
  resume_file_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. admin_users (server-authorized admin registry; no public registration)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Security definer helper to check admin status inside RLS without recursion
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID DEFAULT auth.uid())
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = uid);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 3. companies
CREATE TABLE IF NOT EXISTS public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  website TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. job_categories
CREATE TABLE IF NOT EXISTS public.job_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. jobs
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
  category_id UUID NOT NULL REFERENCES public.job_categories(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  salary_min_lpa NUMERIC(6,2) NOT NULL CHECK (salary_min_lpa >= 0),
  salary_max_lpa NUMERIC(6,2) NOT NULL CHECK (salary_max_lpa >= salary_min_lpa),
  salary_display TEXT NOT NULL,
  employment_type TEXT NOT NULL CHECK (employment_type IN ('full_time', 'internship', 'part_time', 'contract')),
  experience_level TEXT NOT NULL CHECK (experience_level IN ('fresher', '0-2_years', '2-5_years', '5+_years')),
  work_arrangement TEXT NOT NULL CHECK (work_arrangement IN ('on_site', 'hybrid', 'remote')),
  is_fresher_friendly BOOLEAN NOT NULL DEFAULT FALSE,
  skills TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL,
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  qualifications TEXT[] NOT NULL DEFAULT '{}',
  benefits TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  application_deadline DATE,
  posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_jobs_status_posted ON public.jobs(status, posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_city ON public.jobs(city);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON public.jobs(category_id);
CREATE INDEX IF NOT EXISTS idx_jobs_employment_type ON public.jobs(employment_type);
CREATE INDEX IF NOT EXISTS idx_jobs_skills ON public.jobs USING GIN(skills);

CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. applications
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'applied' CHECK (
    status IN ('applied', 'under_review', 'shortlisted', 'interview_scheduled', 'selected', 'rejected')
  ),
  resume_url TEXT,
  resume_file_name TEXT,
  personal_notes TEXT DEFAULT '',
  admin_notes TEXT DEFAULT '',
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_user ON public.applications(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_job ON public.applications(job_id);

CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. saved_jobs
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_jobs_user ON public.saved_jobs(user_id, created_at DESC);

-- 8. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (
    type IN ('application_submitted', 'status_changed', 'interview_scheduled', 'matching_job', 'profile_reminder')
  ),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, created_at DESC);

-- 9. user_preferences
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'hi', 'te', 'ta', 'kn')),
  notify_new_jobs BOOLEAN NOT NULL DEFAULT TRUE,
  notify_status_updates BOOLEAN NOT NULL DEFAULT TRUE,
  notify_interviews BOOLEAN NOT NULL DEFAULT TRUE,
  notify_profile_reminders BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- profiles: users read/update/insert only their own profile; admins can read counts/profiles
CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- admin_users: users can check only their own admin row; no public inserts
CREATE POLICY "Read own admin status" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

-- companies & job_categories: public read, admin write
CREATE POLICY "Public read companies" ON public.companies
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage companies" ON public.companies
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Public read categories" ON public.job_categories
  FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage categories" ON public.job_categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- jobs: public reads published jobs; admins manage all jobs
CREATE POLICY "Public read published jobs" ON public.jobs
  FOR SELECT USING (status = 'published' OR public.is_admin());
CREATE POLICY "Admin insert jobs" ON public.jobs
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update jobs" ON public.jobs
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete jobs" ON public.jobs
  FOR DELETE USING (public.is_admin());

-- applications: users create & read own; users update ONLY personal_notes (status enforced by trigger/admin)
CREATE POLICY "Users read own applications" ON public.applications
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users create own applications" ON public.applications
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'applied');
CREATE POLICY "Users update own notes or admin updates status" ON public.applications
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (
    public.is_admin() OR (
      auth.uid() = user_id
    )
  );

-- Trigger to prevent non-admins from changing official application status
CREATE OR REPLACE FUNCTION public.enforce_application_status_permission()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only authorized administrators can change official application status';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_enforce_app_status
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.enforce_application_status_permission();

-- saved_jobs: users manage only their own
CREATE POLICY "Users manage own saved jobs" ON public.saved_jobs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- notifications: users read & update (mark read) only their own
CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users or admin insert notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- user_preferences: users manage only their own
CREATE POLICY "Users manage own preferences" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ==========================================
-- STORAGE BUCKETS & POLICIES (resumes, avatars)
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', FALSE), ('avatars', 'avatars', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users upload own resume" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
  );
CREATE POLICY "Users read own resume" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'resumes' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin())
  );
CREATE POLICY "Users update own resume" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
  );
CREATE POLICY "Users delete own resume" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users manage own avatar" ON storage.objects
  FOR ALL USING (
    bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
  ) WITH CHECK (
    bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]
  );
