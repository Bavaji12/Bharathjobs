"use client";

import React from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/components/providers/AppProviders";
import { AppNotification } from "@/types";
import { Bell, CheckCheck } from "lucide-react";

export default function NotificationsPage() {
  const { user, toast, t } = useApp();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const res = await fetch("/api/notifications");
      if (!res.ok) return [];
      const json = await res.json();
      return (json.data ?? []) as AppNotification[];
    },
  });

  const markAsRead = async (id: string) => {
    const res = await fetch(`/api/notifications/${id}/read`, { method: "PATCH" });
    if (res.ok) {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  };

  const markAllRead = async () => {
    const res = await fetch("/api/notifications/read-all", { method: "PATCH" });
    if (res.ok) {
      toast("All notifications marked as read", "success");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">{t.navNotifications}</h1>
        {notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:underline"
          >
            <CheckCheck className="h-4 w-4" />
            {t.markAllRead}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Bell className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-semibold text-slate-800">No notifications yet</p>
          <p className="mt-1 text-sm text-slate-500">Application updates and matching job alerts will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markAsRead(n.id)}
              className={`rounded-2xl border p-4 cursor-pointer transition-colors ${
                n.isRead ? "bg-white border-slate-200" : "bg-indigo-50/70 border-indigo-200"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`text-sm ${n.isRead ? "font-medium text-slate-800" : "font-bold text-slate-900"}`}>
                    {n.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(n.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>
                {n.relatedJobId && (
                  <Link
                    href={`/jobs/${n.relatedJobId}`}
                    className="text-xs font-semibold text-indigo-700 hover:underline shrink-0"
                  >
                    View Job →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
