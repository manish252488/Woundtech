"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";

const keys = {
  clinicians: ["clinicians"] as const,
  patients: ["patients"] as const,
  visits: (params?: { patientId?: string }) => ["visits", params] as const,
  visit: (id: string) => ["visit", id] as const,
};

export function useClinicians() {
  return useQuery({
    queryKey: keys.clinicians,
    queryFn: () => api.getClinicians(),
  });
}

export function usePatients() {
  return useQuery({
    queryKey: keys.patients,
    queryFn: () => api.getPatients(),
  });
}

export function useVisits(params?: { clinicianId?: string; patientId?: string }) {
  return useQuery({
    queryKey: keys.visits(params),
    queryFn: () => api.getVisits(params),
  });
}

export function useAllVisits() {
  return useQuery({
    queryKey: keys.visits(),
    queryFn: () => api.getVisits(),
  });
}

export function useVisit(id: string | null) {
  return useQuery({
    queryKey: keys.visit(id ?? ""),
    queryFn: () => (id ? api.getVisit(id) : Promise.resolve(null)),
    enabled: !!id,
  });
}

export function useCreateClinician() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; email: string }) =>
      api.createClinician(body).then((r) => (r.success ? r.data : null)),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.clinicians }),
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; email?: string | null }) =>
      api.createPatient(body).then((r) => (r.success ? r.data : null)),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.patients }),
  });
}

export function useCreateVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      visitDate: string;
      notes?: string | null;
      address?: string | null;
      patientId: string;
    }) =>
      api.createVisit(body).then((r) => (r.success ? r.data : null)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["visits"] });
    },
  });
}

export function useCompleteVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      completionNotes,
    }: {
      id: string;
      completionNotes?: string | null;
    }) => api.completeVisit(id, { completionNotes }),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["visits"] });
      qc.invalidateQueries({ queryKey: keys.visit(id) });
    },
  });
}

export function useUploadAttachments() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ visitId, formData }: { visitId: string; formData: FormData }) =>
      api.uploadAttachments(visitId, formData),
    onSuccess: (_, { visitId }) => {
      qc.invalidateQueries({ queryKey: ["visits"] });
      qc.invalidateQueries({ queryKey: keys.visit(visitId) });
    },
  });
}
