import React from 'react';
import { Building, MapPin } from 'lucide-react';

export default function JobsPage() {
  const jobs = [
  { id: 1, title: 'Backend Engineer (Node.js)', company: 'Syarpa Inc.', location: 'Remote, NG', type: 'Full-time', status: 'Open' },
  { id: 2, title: 'Frontend Developer (React)', company: 'Paystack', location: 'Lagos, NG', type: 'Full-time', status: 'Applied' },
  { id: 3, title: 'Mobile Engineer (Flutter)', company: 'Moniepoint', location: 'Remote', type: 'Full-time', status: 'Applied' },
  { id: 4, title: 'DevOps Specialist', company: 'Interswitch', location: 'Lagos, NG', type: 'Full-time', status: 'Open' },
  { id: 5, title: 'UI/UX Product Designer', company: 'PiggyVest', location: 'Hybrid, Lagos', type: 'Full-time', status: 'Open' },
  { id: 6, title: 'Data Analyst', company: 'Helium Health', location: 'Remote, NG', type: 'Contract', status: 'Open' },
  { id: 7, title: 'QA Automation Engineer', company: 'Brass Banking', location: 'Lagos, NG', type: 'Full-time', status: 'Applied' },
  { id: 8, title: 'Product Manager', company: 'Reliance Health', location: 'Hybrid, Lagos', type: 'Full-time', status: 'Applied' },
  { id: 9, title: 'Cybersecurity Analyst', company: 'MainOne', location: 'Lagos, NG', type: 'Full-time', status: 'Open' },
  { id: 10, title: 'Technical Writer', company: 'Syarpa Inc.', location: 'Remote', type: 'Part-time', status: 'Open' },
  { id: 11, title: 'Python Django Developer', company: 'Peeps Inc.', location: 'Remote, NG', type: 'Full-time', status: 'Applied' },
  { id: 12, title: 'Cloud Architect (AWS)', company: 'Andela', location: 'Remote', type: 'Full-time', status: 'Open' },
  { id: 13, title: 'Machine Learning Engineer', company: 'Data Science NG', location: 'Hybrid, Lagos', type: 'Contract', status: 'Open' },
  { id: 14, title: 'Golang Software Engineer', company: 'Kuda Bank', location: 'Lagos, NG', type: 'Full-time', status: 'Applied' },
  { id: 15, title: 'Scrum Master', company: 'Flutterwave', location: 'Remote, NG', type: 'Full-time', status: 'Applied' }
];


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Explore Open Positions</h2>
      </div>
      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:border-emerald-300 transition-all">
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-zinc-950">{job.title}</h3>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-gray-500 font-medium">
                <span className="flex items-center gap-1"><Building size={14} /> {job.company}</span>
                <span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
              </div>
            </div>
            <button disabled={job.status === 'Applied'} className={`px-5 py-2.5 font-semibold text-sm rounded-lg ${job.status === 'Applied' ? 'bg-zinc-100 text-zinc-400' : 'bg-emerald-600 text-white'}`}>
              {job.status === 'Applied' ? 'Applied' : 'Apply Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}