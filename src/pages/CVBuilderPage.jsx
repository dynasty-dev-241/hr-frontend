import React, { useState } from 'react';
import { 
  Plus, 
  FileText, 
  Eye, 
  Download, 
  Trash2, 
  CheckCircle, 
  Search, 
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

export default function CVBuilderPage() {
  const [searchQuery, setSearchQuery] = useState('');

  // 5 Realistic Demo CVs showcasing different templates and formats
  const [demoCvs, setDemoCvs] = useState([
    {
      id: 'cv_1',
      title: 'Emmanuel_Oluwole_FullStack_2026.pdf',
      template: 'ATS-Friendly Minimalist',
      columns: 'Single Column',
      updatedAt: '2 hours ago',
      matchScore: 94,
      isActive: true,
    },
    {
      id: 'cv_2',
      title: 'Emmanuel_Oluwole_Executive_Senior.pdf',
      template: 'Modern Executive',
      columns: 'Two-Column Hybrid',
      updatedAt: '3 days ago',
      matchScore: 88,
      isActive: false,
    },
    {
      id: 'cv_3',
      title: 'Oluwole_Emmanuel_CloudEngineer_v2.pdf',
      template: 'Technical Professional',
      columns: 'Single Column (Compact)',
      updatedAt: '2 weeks ago',
      matchScore: 91,
      isActive: false,
    },
    {
      id: 'cv_4',
      title: 'Emmanuel_Oluwole_CreativePortfolio.pdf',
      template: 'Creative Infographic',
      columns: 'Left Sidebar Accent',
      updatedAt: '1 month ago',
      matchScore: 76,
      isActive: false,
    },
    {
      id: 'cv_5',
      title: 'Emmanuel_Oluwole_Academic_CV.pdf',
      template: 'Classic Academic (CV)',
      columns: 'Multi-page Standard',
      updatedAt: '3 months ago',
      matchScore: 82,
      isActive: false,
    },
  ]);

  const handleSetActive = (id) => {
    setDemoCvs(prev => 
      prev.map(cv => ({ ...cv, isActive: cv.id === id }))
    );
  };

  const handleDelete = (id) => {
    setDemoCvs(prev => prev.filter(cv => cv.id !== id));
  };

  const filteredCvs = demoCvs.filter(cv => 
    cv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cv.template.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 font-sans text-black">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
          <p className="text-sm text-gray-500">Create, test, and alternate active layouts for job applications.</p>
        </div>
        
        {/* ACTION PANEL */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Search past templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* COMPONENT GRID WORKSPACE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* NEW BUILD INTERACTIVE TRIGGER */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 bg-white transition-all min-h-[250px] cursor-pointer group shadow-sm">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
            <Plus size={24} />
          </div>
          <h4 className="font-bold text-sm text-zinc-900">Build a New CV Layout</h4>
          <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Launch the live constructor to build from first principles.</p>
        </div>

        {/* PAST CVS HISTORIC ITERATIONS */}
        {filteredCvs.map((cv) => (
          <div 
            key={cv.id} 
            className={`bg-white rounded-xl border p-6 flex flex-col justify-between transition-all min-h-[250px] relative shadow-sm ${
              cv.isActive ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {/* CV CARD HEADER */}
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="p-2.5 bg-zinc-900 text-white rounded-lg shrink-0 shadow-inner">
                  <FileText size={20} />
                </div>
                
                {/* MATCH SCORE METRIC BADGE */}
                <div className="flex items-center gap-1 bg-zinc-50 border border-gray-100 px-2 py-1 rounded-md text-xs font-semibold text-zinc-700">
                  <Sparkles size={12} className="text-amber-500" />
                  <span>{cv.matchScore}% ATS</span>
                </div>
              </div>

              {/* METADATA SUMMARY */}
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-zinc-950 truncate" title={cv.title}>
                  {cv.title}
                </h4>
                <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <SlidersHorizontal size={12} />
                  <span>{cv.template}</span>
                </div>
                <p className="text-[11px] text-zinc-400 font-medium">
                  Layout: {cv.columns} • Updated {cv.updatedAt}
                </p>
              </div>
            </div>

            {/* CARD BOTTOM STATUS & ACTIONS */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 shrink-0">
                {cv.isActive ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                    <CheckCircle size={14} /> Active Application CV
                  </span>
                ) : (
                  <button 
                    onClick={() => handleSetActive(cv.id)}
                    className="text-xs font-semibold text-zinc-500 hover:text-black hover:bg-zinc-100 border border-gray-200 px-2.5 py-1 rounded-md transition-colors"
                  >
                    Set as Active
                  </button>
                )}
              </div>

              {/* CONTROLS BAR */}
              <div className="flex items-center gap-1">
                <button className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 rounded-md transition-colors" title="Preview Structure">
                  <Eye size={16} />
                </button>
                <button className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 rounded-md transition-colors" title="Download Document">
                  <Download size={16} />
                </button>
                {!cv.isActive && (
                  <button 
                    onClick={() => handleDelete(cv.id)}
                    className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" 
                    title="Delete Draft"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}