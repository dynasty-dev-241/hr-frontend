import React from "react";

export const RecruitmentFunnel = ({ funnel }) => {
  const stages = [
    { key: "applied", label: "Applied", color: "bg-blue-500" },
    { key: "under_review", label: "Under Review", color: "bg-indigo-500" },
    { key: "shortlisted", label: "Shortlisted", color: "bg-purple-500" },
    { key: "invited", label: "Invited", color: "bg-emerald-500" },
  ];

  const total = funnel?.applied || 1;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
      <h3 className="text-sm font-bold text-gray-900 mb-4">Recruitment Stage Funnel</h3>
      <div className="space-y-4">
        {stages.map((st) => {
          const count = funnel?.[st.key] || 0;
          const percentage = Math.round((count / total) * 100) || 0;

          return (
            <div key={st.key} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-gray-700">
                <span>{st.label}</span>
                <span className="text-gray-500">{count} ({percentage}%)</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${st.color} transition-all duration-500 rounded-full`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};