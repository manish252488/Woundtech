"use client";

import { useState } from "react";
import type { Clinician } from "@/lib/types";

interface CliniciansListProps {
  clinicians: Clinician[];
  loading: boolean;
  onAdd: (data: { name: string; email: string }) => Promise<void>;
  onRefresh: () => void;
}

export function CliniciansList({
  clinicians,
  loading,
  onAdd,
  onRefresh,
}: CliniciansListProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setMessage({ type: "err", text: "Name and email are required." });
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      await onAdd({ name: name.trim(), email: email.trim() });
      setMessage({ type: "ok", text: "Clinician added." });
      setName("");
      setEmail("");
      onRefresh();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to add clinician.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Add clinician
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4">
          <div className="min-w-[200px] flex-1">
            <label htmlFor="clinician-name" className="mb-1 block text-sm font-medium text-slate-700">
              Name
            </label>
            <input
              id="clinician-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="Dr. Jane Smith"
              required
            />
          </div>
          <div className="min-w-[200px] flex-1">
            <label htmlFor="clinician-email" className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="clinician-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
              placeholder="jane@example.com"
              required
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
          <h2 className="text-lg font-semibold text-slate-900">Clinicians</h2>
          <p className="text-sm text-slate-500">
            {loading ? "Loading…" : `${clinicians.length} clinician(s)`}
          </p>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
          </div>
        ) : clinicians.length === 0 ? (
          <p className="p-6 text-center text-slate-500">No clinicians yet. Add one above.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {clinicians.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-900">{c.name}</p>
                  <p className="text-sm text-slate-500">{c.email}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
