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
  existingSlots?: Set<string>; // date strings YYYY-MM-DD (days that have at least one visit)
  bookedSlotKeys?: Set<string>; // "YYYY-MM-DD|HH:mm" for already booked date+time slots
}

const todayStart = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t.getTime();
};

export function CalendarView({
  currentMonth,
  onPrevMonth,
  onNextMonth,
  onSelectDate,
  selectedDate,
  selectedTimeslot,
  onSelectTimeslot,
  existingSlots = new Set(),
  bookedSlotKeys = new Set(),
}: CalendarViewProps) {
  const todayMs = useMemo(() => todayStart(), []);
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
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
        >
          ← Prev
        </button>
        <span className="font-semibold text-slate-900">{monthLabel}</span>
        <button
          type="button"
          onClick={onNextMonth}
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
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
          const dateMs = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
          const isPast = dateMs < todayMs;
          const iso = date.toISOString().slice(0, 10);
          const isSelected =
            !!selectedDate &&
            iso ===
              new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                selectedDate.getDate()
              )
                .toISOString()
                .slice(0, 10);
          const hasVisit = existingSlots.has(iso);
          const disabled = isPast;
          return (
            <button
              key={key}
              type="button"
              onClick={() => !disabled && onSelectDate(date)}
              disabled={disabled}
              className={`cursor-pointer rounded-lg py-2 text-sm ${
                disabled ? "cursor-not-allowed bg-slate-100 text-slate-400" : ""
              } ${
                !disabled && !isCurrentMonth ? "text-slate-300" : ""
              } ${
                !disabled && isCurrentMonth ? "text-slate-900 hover:bg-slate-100" : ""
              } ${isSelected ? "bg-sky-600 text-white hover:bg-sky-700" : ""} ${
                hasVisit && isCurrentMonth && !isSelected && !disabled ? "bg-sky-50 font-medium" : ""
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
              const dateKey = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
              const slotKey = `${dateKey}|${time}`;
              const isBooked = bookedSlotKeys.has(slotKey);
              const now = new Date();
              const isToday =
                selectedDate.getFullYear() === now.getFullYear() &&
                selectedDate.getMonth() === now.getMonth() &&
                selectedDate.getDate() === now.getDate();
              const [h, m] = time.split(":").map(Number);
              const slotEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), h, m + 30, 0, 0);
              const isPastSlot = isToday && slotEnd <= now;
              const disabled = isBooked || isPastSlot;
              const isSelected = selectedTimeslot === time;
              return (
                <button
                  key={time}
                  type="button"
                  onClick={() => !disabled && onSelectTimeslot(time)}
                  disabled={disabled}
                  className={`rounded-lg border py-2 text-sm font-medium ${
                    disabled
                      ? "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400"
                      : "cursor-pointer"
                  } ${
                    !disabled && isSelected
                      ? "border-sky-600 bg-sky-600 text-white"
                      : !disabled
                        ? "border-slate-200 hover:border-sky-400 hover:bg-sky-50"
                        : ""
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
