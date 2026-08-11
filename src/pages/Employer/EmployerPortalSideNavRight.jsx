import React, { useState } from "react";
import { ZapIcon, Plus, Users, BarChart3, Building2, ArrowUpRight, Clock3, Eye, CircleCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const RECENT_APPLICANTS = [
  {
    id: 1,
    name: 'David Adekunle',
    role: 'Backend Engineer (Node.js)',
    time: '12 min ago',
    initials: 'DA',
    status: 'New',
  },
  {
    id: 2,
    name: 'Sarah Ibrahim',
    role: 'Frontend Developer',
    time: '48 min ago',
    initials: 'SI',
    status: 'Review',
  },
  {
    id: 3,
    name: 'Michael Okoro',
    role: 'Corporate Driver',
    time: '2 hrs ago',
    initials: 'MO',
    status: 'Review',
  },
  {
    id: 4,
    name: 'Blessing Eze',
    role: 'Backend Engineer (Node.js)',
    time: '4 hrs ago',
    initials: 'BE',
    status: 'Shortlisted',
  },
];

const ACTIVITY = [
  {
    icon: Users,
    title: 'New application received',
    body: 'David Adekunle applied for Backend Engineer.',
    time: '12 min ago',
  },
  {
    icon: Eye,
    title: 'Your listing is getting attention',
    body: 'Frontend Developer received 28 new views.',
    time: '1 hr ago',
  },
  {
    icon: CircleCheck,
    title: 'Application shortlisted',
    body: 'Blessing Eze was moved to shortlisted.',
    time: '4 hrs ago',
  },
];

export default function EmployerPortalSideNav() {
  const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState('Overview');
  

    return (
        <React.Fragment>
            <aside className="space-y-6">
                {/* Quick actions */}
                <div className="bg-[#090b09] rounded-2xl p-5 text-white overflow-hidden relative">
                  <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-green-500/10 blur-2xl" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-green-400 font-bold">
                          Quick actions
                        </p>

                        <h3 className="employer-font text-base font-extrabold mt-1">
                          Keep hiring moving.
                        </h3>
                      </div>

                      <ZapIcon />
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-5">
                      <button
                        onClick={() => navigate("/employer/create-job")}
                        className="p-3 rounded-xl bg-green-600 hover:bg-green-500 text-left transition-colors"
                      >
                        <Plus size={16} />
                        <p className="text-xs font-bold mt-3">
                          Post a job
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveNav('Applicants')}
                        className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors"
                      >
                        <Users size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          Review applicants
                        </p>
                      </button>

                      {/* <button
                        onClick={() => setActiveNav('Analytics')}
                        className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors"
                      >
                        <BarChart3 size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          View analytics
                        </p>
                      </button> */}

                      <button className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-left transition-colors">
                        <Building2 size={16} className="text-green-400" />
                        <p className="text-xs font-bold mt-3">
                          Company profile
                        </p>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Applicant pipeline */}
                <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h3 className="employer-font text-sm font-extrabold text-gray-950">
                        Recent applicants
                      </h3>

                      <p className="text-[11px] text-gray-400 mt-1">
                        Your latest candidate activity
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveNav('Applicants')}
                      className="text-green-600 hover:text-green-700"
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {RECENT_APPLICANTS.map((applicant) => (
                      <button
                        key={applicant.id}
                        onClick={() => setActiveNav('Applicants')}
                        className="w-full text-left p-4 hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[11px] font-bold text-gray-600 shrink-0">
                            {applicant.initials}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-gray-800 truncate">
                                {applicant.name}
                              </p>

                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${applicant.status === 'New'
                                  ? 'bg-green-50 text-green-700'
                                  : applicant.status === 'Shortlisted'
                                    ? 'bg-blue-50 text-blue-600'
                                    : 'bg-gray-100 text-gray-500'
                                  }`}
                              >
                                {applicant.status}
                              </span>
                            </div>

                            <p className="text-[10px] text-gray-400 truncate mt-1">
                              {applicant.role}
                            </p>

                            <p className="text-[9px] text-gray-400 mt-1">
                              {applicant.time}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setActiveNav('Applicants')}
                    className="w-full py-3.5 border-t border-gray-100 text-xs font-bold text-green-600 hover:bg-green-50/50 transition-colors"
                  >
                    View all applicants
                  </button>
                </div>

                {/* Activity */}
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="employer-font text-sm font-extrabold text-gray-950">
                        Activity
                      </h3>
                      <p className="text-[11px] text-gray-400 mt-1">
                        What's happening
                      </p>
                    </div>

                    <Clock3 size={16} className="text-gray-300" />
                  </div>

                  <div className="space-y-5">
                    {ACTIVITY.map(
                      ({ icon: Icon, title, body, time }, index) => (
                        <div
                          key={title}
                          className="relative flex items-start gap-3"
                        >
                          {index < ACTIVITY.length - 1 && (
                            <div className="absolute left-[15px] top-8 w-px h-8 bg-gray-100" />
                          )}

                          <div className="w-8 h-8 rounded-lg bg-green-50 border border-green-100 flex items-center justify-center shrink-0 relative z-10">
                            <Icon
                              size={14}
                              className="text-green-600"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-bold text-gray-800">
                              {title}
                            </p>

                            <p className="text-[10px] text-gray-400 leading-relaxed mt-1">
                              {body}
                            </p>

                            <p className="text-[9px] text-gray-300 mt-1.5">
                              {time}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </aside>
        </React.Fragment>
    );
}