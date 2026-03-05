"use client";

import { useState } from "react";
import type { Patient } from "@/lib/types";

interface PatientsListProps {
  patients: Patient[];
  loading: boolean;
  onAdd: (data: { name: string; email?: string | null }) => Promise<void>;
  onRefresh: () => void;
}

export function PatientsList({
  patients,
  loading,
  onAdd,
  onRefresh,
}: PatientsListProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setMessage({ type: "err", text: "Name is required." });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await onAdd({
        name: name.trim(),
        email: email.trim() || null,
      });
      setMessage({ type: "ok", text: "Patient added." });
      setName("");
      setEmail("");
      onRefresh();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to add patient.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Add patient
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="patient-name" className="mb-1 block text-sm font-medium text-slate-700">
              Name *
            </label>
            <input
              id="patient-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="John Doe"
              required
            />
          </div>
          <div className="min-w-[200px] flex-1">
            <label htmlFor="patient-email" className="mb-1 block text-sm font-medium text-slate-700">
              Email (optional)
            </label>
            <input
              id="patient-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="john@example.com"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 disabled:bg-slate-300"
            >
              {submitting ? "Adding…" : "Add"}
            </button>
          </div>
        </form>
        {message && (
          <p
            className={`mt-2 text-sm ${
              message.type === "ok" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {message.text}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-lg font-semibold text-slate-900">Patients</h2>
          <p className="text-sm text-slate-500">
            {loading ? "Loading…" : `${patients.length} patient(s)`}
          </p>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          </div>
        ) : patients.length === 0 ? (
          <p className="p-6 text-center text-slate-500">No patients yet. Add one above.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {patients.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-900">{p.name}</p>
                  {p.email && (
                    <p className="text-sm text-slate-500">{p.email}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
