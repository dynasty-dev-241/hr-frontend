import React from "react";

const RANGES = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
  { label: "12 Months", value: "12m" },
  { label: "All Time", value: "all" },
];

export const AnalyticsFilter = ({ selected, onChange }) => {
  return (
    <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-xl w-fit border border-gray-200">
      {RANGES.map((r) => (
        <button
          key={r.value}
          onClick={() => onChange(r.value)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            selected === r.value
              ? "bg-white text-gray-900 shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
};