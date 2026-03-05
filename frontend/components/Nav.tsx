"use client";

type Tab = "upcoming" | "schedule" | "patients" | "visits";

interface NavProps {
  active: Tab;
  onSelect: (tab: Tab) => void;
}

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: "upcoming", label: "Upcoming", icon: "📅" },
  { id: "schedule", label: "Schedule visit", icon: "➕" },
  { id: "patients", label: "Patients", icon: "👤" },
  { id: "visits", label: "All visits", icon: "📋" },
];

export function Nav({ active, onSelect }: NavProps) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
      {tabs.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            active === id
              ? "bg-sky-600 text-white shadow"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <span className="mr-2" aria-hidden>{icon}</span>
          {label}
        </button>
      ))}
    </nav>
  );
}
