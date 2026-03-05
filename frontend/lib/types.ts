export interface Clinician {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;
  name: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VisitAttachment {
  id: string;
  visitId: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  kind: "document" | "image";
  createdAt: string;
}

export interface Visit {
  id: string;
  visitDate: string;
  notes: string | null;
  address: string | null;
  clinicianId: string;
  patientId: string;
  completedAt: string | null;
  completionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  clinician: Clinician;
  patient: Patient;
  attachments?: VisitAttachment[];
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message: string;
  correlationId: string;
}

export interface ApiError {
  success: false;
  errorCode: string;
  message: string;
  details?: unknown;
  correlationId: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
