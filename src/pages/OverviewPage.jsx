import React from 'react';
import { CheckCircle, Clock, FileText } from 'lucide-react';

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Applications Sent</p>
            <h3 className="text-3xl font-bold mt-1">12</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle size={24} /></div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Interviews Scheduled</p>
            <h3 className="text-3xl font-bold mt-1">2</h3>
          </div>
          <div className="p-3 bg-zinc-100 text-black rounded-lg"><Clock size={24} /></div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Profile Strength</p>
            <h3 className="text-3xl font-bold mt-1">85%</h3>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><FileText size={24} /></div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4 text-zinc-900">Recent Activity</h3>
        <div className="border-l-2 border-emerald-500 ml-3 space-y-6 py-2">
          <div className="relative pl-6">
            <div className="absolute -left-[7px] top-1.5 bg-emerald-500 h-3 w-3 rounded-full"></div>
            <p className="text-sm font-semibold">Applied to Full-stack Developer role at Peeps Inc.</p>
            <span className="text-xs text-gray-400">2 days ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}