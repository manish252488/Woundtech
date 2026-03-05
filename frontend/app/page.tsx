"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { Nav } from "@/components/Nav";
import { UpcomingList } from "@/components/UpcomingList";
import { ScheduleForm } from "@/components/ScheduleForm";
import { PatientsList } from "@/components/PatientsList";
import { VisitsTable } from "@/components/VisitsTable";
import { CompleteVisitModal } from "@/components/CompleteVisitModal";
import {
  usePatients,
  useVisits,
  useAllVisits,
  useVisit,
  useCreateVisit,
  useCreatePatient,
  useCompleteVisit,
  useUploadAttachments,
} from "@/hooks/useApi";
import { openCompleteVisit } from "@/store/schedulerSlice";
import type { RootState } from "@/store";
import { useAuth } from "@/contexts/AuthContext";

type Tab = "upcoming" | "schedule" | "patients" | "visits";

export default function Home() {
  const router = useRouter();
  const { token, clinician, loading: authLoading, logout } = useAuth();
  const dispatch = useDispatch();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [filterPatientId, setFilterPatientId] = useState("");

  const completeVisitId = useSelector((s: RootState) => s.scheduler.completeVisitId);

  const { data: patients = [], isLoading: loadingPatients, error: errorPatients } = usePatients();
  const { data: visits = [], isLoading: loadingVisits, error: errorVisits } = useVisits(
    filterPatientId ? { patientId: filterPatientId } : undefined
  );
  const { data: allVisits = [], isLoading: loadingAllVisits, error: errorAllVisits } = useAllVisits();
  const { data: visitForComplete } = useVisit(completeVisitId);

  const createVisit = useCreateVisit();
  const createPatient = useCreatePatient();
  const completeVisitMutation = useCompleteVisit();
  const uploadAttachments = useUploadAttachments();

  useEffect(() => {
    if (!authLoading && !token) {
      router.replace("/auth");
    }
  }, [authLoading, token, router]);

  const fetchError = errorPatients?.message ?? errorVisits?.message ?? errorAllVisits?.message ?? null;

  const handleCreateVisit = async (data: {
    patientId: string;
    visitDate: string;
    notes: string;
    address: string;
  }) => {
    const result = await createVisit.mutateAsync({
      ...data,
      address: data.address || null,
      notes: data.notes || null,
    });
    if (!result) throw new Error("Failed to create visit");
  };

  const handleCompleteVisit = async (params: {
    id: string;
    completionNotes: string | null;
    files: File[];
  }) => {
    await completeVisitMutation.mutateAsync({
      id: params.id,
      completionNotes: params.completionNotes,
    });
    if (params.files.length > 0) {
      const formData = new FormData();
      params.files.forEach((f) => formData.append("files", f));
      await uploadAttachments.mutateAsync({ visitId: params.id, formData });
    }
  };

  const loadingComplete =
    completeVisitMutation.isPending || uploadAttachments.isPending;

  if (authLoading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-sm font-semibold text-white shadow-sm">
              T
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Patient Visit Tracker
              </h1>
              <p className="text-sm text-slate-500">
                {clinician ? `Logged in as ${clinician.name}` : "Schedule and view appointments"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              router.replace("/auth");
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>
        <Nav active={tab} onSelect={setTab} />
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {fetchError && (
          <div
            className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800"
            role="alert"
          >
            <div>
              <p className="font-medium">Could not load data</p>
              <p className="text-sm">{fetchError}</p>
            </div>
          </div>
        )}

        {tab === "upcoming" && (
          <section>
            <h2 className="mb-4 text-xl font-semibold text-slate-900">
              Upcoming appointments
            </h2>
            <UpcomingList
              visits={allVisits}
              loading={loadingAllVisits}
              onCompleteVisit={(id) => dispatch(openCompleteVisit(id))}
            />
          </section>
        )}

        {tab === "schedule" && (
          <section className="max-w-2xl">
            <ScheduleForm
              patients={patients}
              existingVisitDates={allVisits.map((v) => v.visitDate)}
              onSubmit={handleCreateVisit}
            />
          </section>
        )}

        {tab === "patients" && (
          <section>
            <PatientsList
              patients={patients}
              loading={loadingPatients}
              onAdd={async (data) => {
                const result = await createPatient.mutateAsync(data);
                if (!result) throw new Error("Failed to add patient");
              }}
              onRefresh={() => {}}
            />
          </section>
        )}

        {tab === "visits" && (
          <section>
            <VisitsTable
              visits={visits}
              patients={patients}
              loading={loadingVisits}
              filterPatientId={filterPatientId}
              onFilterPatient={setFilterPatientId}
              onCompleteVisit={(id) => dispatch(openCompleteVisit(id))}
            />
          </section>
        )}
      </main>

      <CompleteVisitModal
        visit={visitForComplete ?? null}
        onComplete={handleCompleteVisit}
        loading={loadingComplete}
      />

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-sm text-slate-500">
        Woundtech Patient Visit Tracker
      </footer>
    </div>
  );
}
