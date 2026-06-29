import React, { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { User, FileText, Briefcase, LogOut } from 'lucide-react';

export default function MainLayout({ user, handleLogout }) {
  const [greeting, setGreeting] = useState('Hello');

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting('Good morning');
    else if (hr < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 text-black font-sans">
      <h1 className="text-red-600 text-4xl">
        TEST BUILD 12345
      </h1>
      {/* SIDEBAR */}
      <aside className="w-64 bg-black text-white flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-2 mb-10">
            <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">H</div>
            <span className="text-xl font-bold tracking-wider">HR<span className="text-emerald-500">Nexus</span></span>
          </div>

          <nav className="space-y-2">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}
            >
              <User size={18} /> Overview
            </NavLink>
            <NavLink
              to="/dashboard/cv-builder"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}
            >
              <FileText size={18} /> Build / Manage CV
            </NavLink>
            <NavLink
              to="/dashboard/jobs"
              className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:bg-zinc-900 hover:text-white'}`}
            >
              <Briefcase size={18} /> Apply for Jobs
            </NavLink>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors w-full text-left"
        >
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {greeting}, <span className="text-emerald-600">{user.name}</span>! 👋
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Welcome back to your career portal.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-zinc-950">{user.name}</p>
              <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-medium">{user.role}</span>
            </div>
            <div className="h-10 w-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold border-2 border-emerald-500">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-6xl w-full mx-auto space-y-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}