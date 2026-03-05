import type { ApiResponse } from "./types";

const API_BASE =
  typeof window !== "undefined"
    ? ""
    : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

let authToken: string | null = null;
export function setAuthToken(token: string | null) {
  authToken = token;
}
export function getAuthToken() {
  return authToken;
}

function authHeaders(path: string): HeadersInit {
  const headers: Record<string, string> = {};
  if (authToken && (path.startsWith("/visits") || path.startsWith("/auth"))) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    ...(authHeaders(path) as Record<string, string>),
    "Content-Type": "application/json",
  };
  const optsHeaders = options?.headers;
  if (
    optsHeaders &&
    typeof optsHeaders === "object" &&
    !(optsHeaders instanceof Headers) &&
    !Array.isArray(optsHeaders)
  ) {
    Object.assign(headers, optsHeaders);
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE || ""}/api/v1${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Network error. Is the API running?";
    throw new Error(message);
  }

  const contentType = res.headers.get("content-type");
  const isJson = contentType?.includes("application/json");

  if (!isJson) {
    const status = res.status;
    throw new Error(
      status === 502 || status === 503
        ? "Service temporarily unavailable. Try again shortly."
        : `Request failed (${status})`
    );
  }

  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok && !json.success) {
    throw new Error((json as { message: string }).message ?? "Request failed");
  }
  return json;
}

export const api = {
  getClinicians: () =>
    request<import("./types").Clinician[]>("/clinicians").then((r) =>
      r.success ? r.data : []
    ),
  createClinician: (body: { name: string; email: string }) =>
    request<import("./types").Clinician>("/clinicians", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getPatients: () =>
    request<import("./types").Patient[]>("/patients").then((r) =>
      r.success ? r.data : []
    ),
  createPatient: (body: { name: string; email?: string | null }) =>
    request<import("./types").Patient>("/patients", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getVisits: (params?: { patientId?: string }) => {
    const search = new URLSearchParams();
    if (params?.patientId) search.set("patientId", params.patientId);
    const q = search.toString();
    return request<import("./types").Visit[]>(
      `/visits${q ? `?${q}` : ""}`
    ).then((r) => (r.success ? r.data : []));
  },
  createVisit: (body: {
    visitDate: string;
    notes?: string | null;
    address?: string | null;
    patientId: string;
  }) =>
    request<import("./types").Visit>("/visits", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getVisit: (id: string) =>
    request<import("./types").Visit>(`/visits/${id}`).then((r) =>
      r.success ? r.data : null
    ),

  completeVisit: (id: string, body: { completionNotes?: string | null }) =>
    request<import("./types").Visit>(`/visits/${id}/complete`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ clinician: import("./types").Clinician; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  register: (body: { name: string; email: string; password: string }) =>
    request<{ clinician: import("./types").Clinician; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getMe: () =>
    request<import("./types").Clinician>("/auth/me").then((r) =>
      r.success ? r.data : null
    ),

  uploadAttachments: (visitId: string, formData: FormData) => {
    const base =
      typeof window !== "undefined"
        ? ""
        : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
    const headers: Record<string, string> = {};
    if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
    return fetch(`${base || ""}/api/v1/visits/${visitId}/attachments`, {
      method: "POST",
      headers,
      body: formData,
    }).then(async (res) => {
      const json = await res.json();
      if (!res.ok) throw new Error((json as { message?: string }).message ?? "Upload failed");
      return json.data as import("./types").VisitAttachment[];
    });
  },
};
