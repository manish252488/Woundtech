"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Clinician } from "@/lib/types";
import { api, setAuthToken, getAuthToken } from "@/lib/api";

const TOKEN_KEY = "patient_tracker_token";

interface AuthState {
  clinician: Clinician | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [clinician, setClinician] = useState<Clinician | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const logout = useCallback(() => {
    setTokenState(null);
    setClinician(null);
    setAuthToken(null);
    if (typeof window !== "undefined") localStorage.removeItem(TOKEN_KEY);
  }, []);

  const loadUser = useCallback(async (t: string) => {
    setAuthToken(t);
    const me = await api.getMe();
    if (me) {
      setClinician(me);
    } else {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
    if (stored) {
      setTokenState(stored);
      setAuthToken(stored);
      api.getMe()
        .then((me) => {
          if (me) setClinician(me);
          else logout();
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    const res = await api.login({ email, password });
    if (!res.success) {
      setError((res as { message: string }).message ?? "Login failed");
      throw new Error((res as { message: string }).message);
    }
    const data = res.data as { clinician: Clinician; token: string };
    if (typeof window !== "undefined") localStorage.setItem(TOKEN_KEY, data.token);
    setTokenState(data.token);
    setAuthToken(data.token);
    setClinician(data.clinician);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setError(null);
    const res = await api.register({ name, email, password });
    if (!res.success) {
      setError((res as { message: string }).message ?? "Registration failed");
      throw new Error((res as { message: string }).message);
    }
    const data = res.data as { clinician: Clinician; token: string };
    if (typeof window !== "undefined") localStorage.setItem(TOKEN_KEY, data.token);
    setTokenState(data.token);
    setAuthToken(data.token);
    setClinician(data.clinician);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      clinician,
      token,
      loading,
      login,
      register,
      logout,
      error,
      clearError: () => setError(null),
    }),
    [clinician, token, loading, login, register, logout, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
