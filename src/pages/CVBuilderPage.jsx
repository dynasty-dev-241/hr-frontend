import React from 'react';
import { Plus, FileText } from 'lucide-react';

export default function CVBuilderPage() {
  return (
    <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
        <p className="text-sm text-gray-500">Create or upload your optimized resume.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 transition-colors cursor-pointer group">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
            <Plus size={24} />
          </div>
          <h4 className="font-semibold text-sm">Build a New CV</h4>
        </div>
      </div>
    </div>
  );
}