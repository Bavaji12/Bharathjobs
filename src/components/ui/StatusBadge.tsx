import { ApplicationStatus } from "@/types";

const STATUS_STYLES: Record<ApplicationStatus, { label: string; className: string }> = {
  applied: { label: "Applied", className: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  under_review: { label: "Under Review", className: "bg-amber-50 text-amber-700 border-amber-200" },
  shortlisted: { label: "Shortlisted", className: "bg-sky-50 text-sky-700 border-sky-200" },
  interview_scheduled: { label: "Interview Scheduled", className: "bg-purple-50 text-purple-700 border-purple-200" },
  selected: { label: "Selected", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-700 border-red-200" },
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.applied;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}
