"use client";

import { useMemo } from "react";

const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

interface CalendarViewProps {
  currentMonth: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (date: Date) => void;
  selectedDate: Date | null;
  selectedTimeslot: string | null;
  onSelectTimeslot: (time: string) => void;
  existingSlots?: Set<string>; // ISO date strings of existing visit dates (for styling)
}

export function CalendarView({
  currentMonth,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  selectedDate,
  selectedTimeslot,
  onSelectTimeslot,
  existingSlots = new Set(),
}: CalendarViewProps) {
  const { days, firstDayOffset } = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const firstDay = first.getDay();
    const totalDays = last.getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const days: { date: Date; isCurrentMonth: boolean; key: string }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      days.push({
        date: new Date(year, month - 1, d),
        isCurrentMonth: false,
        key: `prev-${d}`,
      });
    }
    for (let d = 1; d <= totalDays; d++) {
      days.push({
        date: new Date(year, month, d),
        isCurrentMonth: true,
        key: `curr-${d}`,
      });
    }
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({
        date: new Date(year, month + 1, d),
        isCurrentMonth: false,
        key: `next-${d}`,
      });
    }
    return { days, firstDayOffset: firstDay };
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const dayKeys = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevMonth}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
        >
          ← Prev
        </button>
        <span className="font-semibold text-slate-900">{monthLabel}</span>
        <button
          type="button"
          onClick={onNextMonth}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
        >
          Next →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
        {dayKeys.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map(({ date, isCurrentMonth, key }) => {
          const iso = date.toISOString().slice(0, 10);
          const isSelected =
            selectedDate &&
            date.getDate() === selectedDate.getDate() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getFullYear() === selectedDate.getFullYear();
          const hasVisit = existingSlots.has(iso);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDate(date)}
              className={`rounded-lg py-2 text-sm ${
                !isCurrentMonth ? "text-slate-300" : "text-slate-900 hover:bg-slate-100"
              } ${isSelected ? "bg-sky-600 text-white hover:bg-sky-700" : ""} ${
                hasVisit && isCurrentMonth && !isSelected ? "bg-sky-50 font-medium" : ""
              }`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="border-t border-slate-200 pt-4">
          <p className="mb-2 text-sm font-medium text-slate-700">
            Select time for {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </p>
          <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
            {TIME_SLOTS.map((time) => {
              const isSelected = selectedTimeslot === time;
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => onSelectTimeslot(time)}
                  className={`rounded-lg border py-2 text-sm font-medium ${
                    isSelected
                      ? "border-sky-600 bg-sky-600 text-white"
                      : "border-slate-200 hover:border-sky-400 hover:bg-sky-50"
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
