"use client";

import { useState } from "react";
import type { Visit } from "@/lib/types";
import { useRouter } from "next/navigation";

function formatDate(d: string) {
  const date = new Date(d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dOnly = new Date(date);
  dOnly.setHours(0, 0, 0, 0);
  if (dOnly.getTime() === today.getTime()) return "Today";
  if (dOnly.getTime() === tomorrow.getTime()) return "Tomorrow";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

function formatTime(d: string) {
  return new Date(d).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

interface UpcomingListProps {
  visits: Visit[];
  loading: boolean;
  onCompleteVisit?: (visitId: string) => void;
}

export function UpcomingList({ visits, loading, onCompleteVisit }: UpcomingListProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");
  const now = new Date();
  const upcoming = visits
    .filter((v) => new Date(v.visitDate) >= now)
    .filter((v) => {
      if (statusFilter === "pending") return !v.completedAt;
      if (statusFilter === "completed") return !!v.completedAt;
      return true;
    })
    .sort(
      (a, b) =>
        new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()
    );
  const past = visits
    .filter((v) => new Date(v.visitDate) < now)
    .sort(
      (a, b) =>
        new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime()
    );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  if (upcoming.length === 0 && past.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        <p className="text-lg">No visits yet.</p>
        <p className="mt-1 text-sm">Schedule a visit from the &quot;Schedule visit&quot; tab.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {upcoming.length > 0 && (
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-sky-600">
              Upcoming appointments
            </h2>
            <div className="flex gap-1 rounded-full bg-slate-100 p-1 text-xs font-medium text-slate-600">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`cursor-pointer rounded-full px-3 py-1 ${
                  statusFilter === "all" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("pending")}
                className={`cursor-pointer rounded-full px-3 py-1 ${
                  statusFilter === "pending" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                Pending
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("completed")}
                className={`cursor-pointer rounded-full px-3 py-1 ${
                  statusFilter === "completed" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                Completed
              </button>
            </div>
          </div>
          <ul className="space-y-2">
            {upcoming.map((v) => (
              <li
                key={v.id}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:bg-slate-50"
                onClick={() => router.push(`/visits/${v.id}`)}
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {v.patient?.name ?? "Unknown patient"} with{" "}
                    {v.clinician?.name ?? "Unknown clinician"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatDate(v.visitDate)} at {formatTime(v.visitDate)}
                  </p>
                  {v.address && (
                    <p className="mt-0.5 text-sm text-slate-500">{v.address}</p>
                  )}
                  {v.notes && (
                    <p className="mt-1 text-sm text-slate-600">{v.notes}</p>
                  )}
                </div>
                {!v.completedAt && onCompleteVisit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCompleteVisit(v.id);
                    }}
                    className="shrink-0 cursor-pointer rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    Complete
                  </button>
                )}
                {v.completedAt && (
                  <span className="shrink-0 rounded bg-slate-100 px-2 py-1 text-xs text-slate-600">
                    Completed
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Past visits
          </h2>
          <ul className="space-y-2">
            {past.slice(0, 10).map((v) => (
              <li
                key={v.id}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white p-3 text-slate-600 hover:bg-slate-50"
                onClick={() => router.push(`/visits/${v.id}`)}
              >
                <div>
                  <p className="font-medium">
                    {v.patient?.name ?? "Unknown"} · {v.clinician?.name ?? "Unknown"}
                  </p>
                  <p className="text-sm">
                    {formatDate(v.visitDate)} at {formatTime(v.visitDate)}
                  </p>
                </div>
                {!v.completedAt && onCompleteVisit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCompleteVisit(v.id);
                    }}
                    className="shrink-0 cursor-pointer rounded-lg bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    Complete
                  </button>
                )}
                {v.completedAt && (
                  <span className="shrink-0 text-xs text-slate-400">Completed</span>
                )}
              </li>
            ))}
          </ul>
          {past.length > 10 && (
            <p className="mt-2 text-sm text-slate-500">
              + {past.length - 10} more in &quot;All visits&quot;
            </p>
          )}
        </section>
      )}
    </div>
  );
}
