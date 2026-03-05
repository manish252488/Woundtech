"use client";

import { useRouter, useParams } from "next/navigation";
import { useVisit } from "@/hooks/useApi";

export default function VisitDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { data: visit, isLoading, error } = useVisit(id ?? null);

  if (!id) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm text-red-600">Missing visit id.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !visit) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-4 inline-flex cursor-pointer items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          ← Back
        </button>
        <p className="text-sm text-red-600">
          {(error as Error | undefined)?.message ?? "Could not load visit details."}
        </p>
      </div>
    );
  }

  const date = new Date(visit.visitDate).toLocaleString();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 inline-flex cursor-pointer items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        ← Back
      </button>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-xl font-semibold text-slate-900">Visit details</h1>
        <p className="mb-4 text-sm text-slate-500">{date}</p>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h2 className="mb-1 text-sm font-semibold text-slate-700">Patient</h2>
            <p className="text-sm text-slate-900">{visit.patient?.name ?? "Unknown"}</p>
            {visit.patient?.email && (
              <p className="text-sm text-slate-500">{visit.patient.email}</p>
            )}
          </div>
          <div>
            <h2 className="mb-1 text-sm font-semibold text-slate-700">Clinician</h2>
            <p className="text-sm text-slate-900">{visit.clinician?.name ?? "Unknown"}</p>
            {visit.clinician?.email && (
              <p className="text-sm text-slate-500">{visit.clinician.email}</p>
            )}
          </div>
        </div>

        {visit.address && (
          <div className="mt-4">
            <h2 className="mb-1 text-sm font-semibold text-slate-700">Location</h2>
            <p className="text-sm text-slate-900">{visit.address}</p>
          </div>
        )}

        {visit.notes && (
          <div className="mt-4">
            <h2 className="mb-1 text-sm font-semibold text-slate-700">Visit notes</h2>
            <p className="whitespace-pre-line text-sm text-slate-800">{visit.notes}</p>
          </div>
        )}

        <div className="mt-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-700">Status</h2>
          <p className="text-sm text-slate-900">
            {visit.completedAt
              ? `Completed at ${new Date(visit.completedAt).toLocaleString()}`
              : "Not completed yet"}
          </p>
          {visit.completionNotes && (
            <p className="mt-1 whitespace-pre-line text-sm text-slate-800">
              {visit.completionNotes}
            </p>
          )}
        </div>

        {visit.attachments && visit.attachments.length > 0 && (
          <div className="mt-4">
            <h2 className="mb-1 text-sm font-semibold text-slate-700">Attachments</h2>
            <ul className="space-y-1 text-sm">
              {visit.attachments.map((a) => (
                <li key={a.id}>
                  <a
                    href={`/uploads/${a.filePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sky-600 hover:underline"
                  >
                    {a.fileName}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

