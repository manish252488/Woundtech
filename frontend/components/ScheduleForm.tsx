"use client";

import { useState, useMemo, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { Patient } from "@/lib/types";
import type { RootState } from "@/store";
import {
  setViewMode,
  setSelectedDate,
  setSelectedTimeslot,
  type ScheduleViewMode,
} from "@/store/schedulerSlice";
import { CalendarView } from "./CalendarView";

interface ScheduleFormProps {
  patients: Patient[];
  existingVisitDates?: string[]; // ISO date strings for calendar highlights
  onSubmit: (data: {
    patientId: string;
    visitDate: string;
    notes: string;
    address: string;
  }) => Promise<void>;
}

export function ScheduleForm({
  patients,
  existingVisitDates = [],
  onSubmit,
}: ScheduleFormProps) {
  const dispatch = useDispatch();
  const viewMode = useSelector((s: RootState) => s.scheduler.viewMode);
  const selectedDate = useSelector((s: RootState) => s.scheduler.selectedDate);
  const selectedTimeslot = useSelector((s: RootState) => s.scheduler.selectedTimeslot);

  const [patientId, setPatientId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const today = new Date().toISOString().slice(0, 10);
  const minTimeToday =
    date === today
      ? (() => {
          const n = new Date();
          return `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
        })()
      : undefined;

  const existingSlots = useMemo(
    () => new Set(existingVisitDates.map((d) => d.slice(0, 10))),
    [existingVisitDates]
  );

  const bookedSlotKeys = useMemo(() => {
    const set = new Set<string>();
    for (const iso of existingVisitDates) {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) continue;
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      const dateStr = `${y}-${m}-${day}`;
      const mins = d.getMinutes();
      const slotMin = mins < 30 ? "00" : "30";
      const h = String(d.getHours()).padStart(2, "0");
      const timeStr = `${h}:${slotMin}`;
      set.add(`${dateStr}|${timeStr}`);
    }
    return set;
  }, [existingVisitDates]);

  const calendarSelectedDate =
    selectedDate != null ? new Date(selectedDate + "T12:00:00") : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let visitAt: Date;
    if (viewMode === "calendar" && selectedDate && selectedTimeslot) {
      visitAt = new Date(`${selectedDate}T${selectedTimeslot}`);
    } else if (viewMode === "simple" && date && time) {
      visitAt = new Date(`${date}T${time}`);
    } else {
      setMessage({
        type: "err",
        text:
          viewMode === "calendar"
            ? "Select a date and time slot from the calendar."
            : "Please fill patient, date and time.",
      });
      return;
    }
    const now = new Date();
    if (!(visitAt instanceof Date) || Number.isNaN(visitAt.getTime()) || visitAt <= now) {
      setMessage({
        type: "err",
        text: "Please choose a future date and time.",
      });
      return;
    }
    const visitDate = visitAt.toISOString();
    if (!patientId) {
      setMessage({ type: "err", text: "Please select a patient." });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await onSubmit({
        patientId,
        visitDate,
        notes: notes.trim() || "",
        address: address.trim() || "",
      });
      setMessage({ type: "ok", text: "Visit scheduled successfully." });
      setPatientId("");
      setDate("");
      setTime("09:00");
      setAddress("");
      setNotes("");
      dispatch(setSelectedDate(null));
      dispatch(setSelectedTimeslot(null));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to schedule visit.";
      const isDoubleBook = /already booked|time slot/i.test(msg);
      setMessage({
        type: "err",
        text: isDoubleBook
          ? "This time slot is already booked. Please choose another date or time."
          : msg,
      });
    } finally {
      setLoading(false);
    }
  };

  const canSubmit =
    patientId &&
    (viewMode === "simple" ? date && time : selectedDate && selectedTimeslot);

  useEffect(() => {
    if (!message || message.type !== "ok") return;
    const id = window.setTimeout(() => setMessage(null), 3000);
    return () => window.clearTimeout(id);
  }, [message]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Schedule a new visit
      </h2>

      <div className="mb-4 flex gap-2">
        {(["simple", "calendar"] as ScheduleViewMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => dispatch(setViewMode(mode))}
            className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium ${
              viewMode === mode
                ? "bg-sky-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {mode === "simple" ? "Date & time" : "Calendar"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="schedule-patient" className="mb-1 block text-sm font-medium text-slate-700">
            Patient *
          </label>
          <select
            id="schedule-patient"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            required
          >
            <option value="">Select patient</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.email ? `(${p.email})` : ""}
              </option>
            ))}
          </select>
        </div>

        {viewMode === "simple" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="schedule-date" className="mb-1 block text-sm font-medium text-slate-700">
                Date *
              </label>
              <input
                id="schedule-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                min={today}
                required
              />
            </div>
            <div>
              <label htmlFor="schedule-time" className="mb-1 block text-sm font-medium text-slate-700">
                Time *
              </label>
              <input
                id="schedule-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                min={minTimeToday}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
                required
              />
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <CalendarView
              currentMonth={calendarMonth}
              onPrevMonth={() => setCalendarMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1))}
              onNextMonth={() => setCalendarMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1))}
              onSelectDate={(d) =>
                dispatch(
                  setSelectedDate(
                    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
                      d.getDate()
                    ).padStart(2, "0")}`
                  )
                )
              }
              selectedDate={calendarSelectedDate}
              selectedTimeslot={selectedTimeslot}
              onSelectTimeslot={(t) => dispatch(setSelectedTimeslot(t))}
              existingSlots={existingSlots}
              bookedSlotKeys={bookedSlotKeys}
            />
          </div>
        )}

        <div>
          <label htmlFor="schedule-address" className="mb-1 block text-sm font-medium text-slate-700">
            Location / Address (optional)
          </label>
          <input
            id="schedule-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            placeholder="e.g. 123 Main St, Clinic A"
          />
        </div>
        <div>
          <label htmlFor="schedule-notes" className="mb-1 block text-sm font-medium text-slate-700">
            Notes for appointment (optional)
          </label>
          <textarea
            id="schedule-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            placeholder="Visit notes..."
          />
        </div>

        {message && (
          <p
            className={`text-sm ${
              message.type === "ok" ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {message.text}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || patients.length === 0 || !canSubmit}
          className="w-full cursor-pointer rounded-lg bg-sky-600 px-4 py-2 font-medium text-white shadow hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Scheduling…" : "Schedule visit"}
        </button>
      </form>
      {patients.length === 0 && (
        <p className="mt-3 text-sm text-amber-600">
          Add at least one patient first (Patients tab).
        </p>
      )}

      {message && message.type === "ok" && (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs rounded-lg bg-emerald-600 px-4 py-3 text-sm text-white shadow-lg">
          {message.text}
        </div>
      )}
    </div>
  );
}
