// User making use of the Browse Jobs feature before they log in -> them having a look an dfeel of the system actually.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, MapPin } from 'lucide-react';

export default function JobsPage() {

    const navigate = useNavigate();

  const jobs = [
    { id: 1,  title: 'Backend Engineer (Node.js)',    company: 'Syarpa Inc.',       location: 'Remote, NG',    type: 'Full-time', status: 'Open'},
    { id: 2,  title: 'Frontend Developer (React)',    company: 'Paystack',           location: 'Lagos, NG',     type: 'Full-time', status: 'Open'},
    { id: 3,  title: 'Mobile Engineer (Flutter)',     company: 'Moniepoint',         location: 'Remote',        type: 'Full-time', status: 'Open'},
    { id: 4,  title: 'DevOps Specialist',             company: 'Interswitch',        location: 'Lagos, NG',     type: 'Full-time', status: 'Open'},
    { id: 5,  title: 'UI/UX Product Designer',        company: 'PiggyVest',          location: 'Hybrid, Lagos', type: 'Full-time', status: 'Open'},
    { id: 6,  title: 'Data Analyst',                  company: 'Helium Health',      location: 'Remote, NG',    type: 'Contract',  status: 'Open'},
    { id: 7,  title: 'QA Automation Engineer',        company: 'Brass Banking',      location: 'Lagos, NG',     type: 'Full-time', status: 'Open'},
    { id: 8,  title: 'Product Manager',               company: 'Reliance Health',    location: 'Hybrid, Lagos', type: 'Full-time', status: 'Open'},
    { id: 9,  title: 'Cybersecurity Analyst',         company: 'MainOne',            location: 'Lagos, NG',     type: 'Full-time', status: 'Open'},
    { id: 10, title: 'Technical Writer',              company: 'Syarpa Inc.',        location: 'Remote',        type: 'Part-time', status: 'Open'},
    { id: 11, title: 'Python Django Developer',       company: 'Peeps Inc.',         location: 'Remote, NG',    type: 'Full-time', status: 'Open'},
    { id: 12, title: 'Cloud Architect (AWS)',         company: 'Andela',             location: 'Remote',        type: 'Full-time', status: 'Open'},
    { id: 13, title: 'Machine Learning Engineer',     company: 'Data Science NG',    location: 'Hybrid, Lagos', type: 'Contract',  status: 'Open'},
    { id: 14, title: 'Golang Software Engineer',      company: 'Kuda Bank',          location: 'Lagos, NG',     type: 'Full-time', status: 'Open'},
    { id: 15, title: 'Scrum Master',                  company: 'Flutterwave',        location: 'Remote, NG',    type: 'Full-time', status: 'Open'},
  ];

  return (
    <div className="space-y-5 md:space-y-6 p-4">

      {/* ── Page heading ── */}
      <div>
        <h2 className="text-lg md:text-xl font-bold text-zinc-900">Explore Open Positions</h2>
        <p className="text-xs md:text-sm text-gray-500 mt-0.5">
          Find vetted roles matching your tech stack.
        </p>
      </div>

      {/* ── Job list ── */}
      <div className="space-y-3 md:space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white p-4 md:p-5 lg:p-6 rounded-xl border border-gray-200 shadow-sm
                       flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:gap-4
                       hover:border-emerald-300 transition-all"
          >
            {/* ── Job info ── */}
            <div className="space-y-1.5 min-w-0 flex-1">
              <h3 className="font-bold text-base md:text-lg text-zinc-950 leading-tight truncate">
                {job.title}
              </h3>

              <div className="flex flex-wrap items-center gap-y-1.5 gap-x-3 text-xs text-gray-500 font-medium">
                <span className="flex items-center gap-1 min-w-0">
                  <Building size={13} className="shrink-0" />
                  <span className="truncate">{job.company}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <MapPin size={13} className="shrink-0" />
                  {job.location}
                </span>
                {/* Job type badge */}
                <span className="bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded font-medium shrink-0">
                  {job.type}
                </span>
              </div>
            </div>

            {/* ── CTA button ── */}
            <div className="w-full sm:w-auto shrink-0">
              <button
                onClick={() => navigate("/demo-login")}
                disabled={job.status === ''}
                className={`w-full sm:w-auto px-5 py-2.5 font-semibold text-sm rounded-lg transition-colors cursor-pointer
                  ${job.status === 'Apply Now'
                    ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
              >
                {job.status === 'Applied' ? 'Applied' : 'Apply Now'}
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}