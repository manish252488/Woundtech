"use client";

import type { Visit, Patient } from "@/lib/types";
import { useRouter } from "next/navigation";

function formatDateTime(d: string) {
  const date = new Date(d);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

interface VisitsTableProps {
  visits: Visit[];
  patients: Patient[];
  loading: boolean;
  filterPatientId: string;
  onFilterPatient: (id: string) => void;
  onCompleteVisit?: (visitId: string) => void;
}

export function VisitsTable({
  visits,
  patients,
  loading,
  filterPatientId,
  onFilterPatient,
  onCompleteVisit,
}: VisitsTableProps) {
  const router = useRouter();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="min-w-[180px]">
          <label htmlFor="filter-patient" className="mb-1 block text-sm font-medium text-slate-700">
            Filter by patient
          </label>
          <select
            id="filter-patient"
            value={filterPatientId}
            onChange={(e) => onFilterPatient(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
          >
            <option value="">All patients</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-lg font-semibold text-slate-900">All visits</h2>
          <p className="text-sm text-slate-500">
            {loading ? "Loading…" : `Reverse chronological · ${visits.length} visit(s)`}
          </p>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          </div>
        ) : visits.length === 0 ? (
          <p className="p-6 text-center text-slate-500">
            No visits match. Schedule a visit or clear filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Date & time</th>
                  <th className="px-4 py-3 font-medium">Patient</th>
                  <th className="px-4 py-3 font-medium">Notes</th>
                  {onCompleteVisit && (
                    <th className="px-4 py-3 font-medium w-24">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visits.map((v) => (
                  <tr
                    key={v.id}
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => router.push(`/visits/${v.id}`)}
                  >
                    <td className="px-4 py-3 text-slate-900">
                      {formatDateTime(v.visitDate)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-slate-900">
                        {v.patient?.name ?? "—"}
                      </span>
                      {v.patient?.email && (
                        <span className="ml-1 text-slate-500">({v.patient.email})</span>
                      )}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-slate-600">
                      {v.notes || "—"}
                    </td>
                    {onCompleteVisit && (
                      <td className="px-4 py-3">
                        {!v.completedAt ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onCompleteVisit(v.id);
                            }}
                            className="cursor-pointer rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            Complete
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Done</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
