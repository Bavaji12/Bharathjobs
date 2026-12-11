export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="text-slate-600 leading-relaxed">
        BharatJobs protects user data using Supabase Authentication, PostgreSQL Row Level Security (RLS), and private user-scoped storage buckets for resumes. Users can access and update only their own private records.
      </p>
    </div>
  );
}
