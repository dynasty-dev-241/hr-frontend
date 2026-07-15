import React, { useState, useMemo } from 'react';
import {
  Building2, MapPin, Search, X, Star, Clock, ArrowLeft,
  LayoutList, LayoutGrid, GraduationCap, HardHat,
  Briefcase, TrendingUp, Users, CheckCircle, SlidersHorizontal
} from 'lucide-react';

// ─── Category colour config ───────────────────────────────────────────────────

const CAT = {
  Engineering:  { border: '#6366f1', bg: '#eef2ff', text: '#3730a3' },
  Design:       { border: '#a855f7', bg: '#faf5ff', text: '#6b21a8' },
  Data:         { border: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
  Management:   { border: '#3b82f6', bg: '#eff6ff', text: '#1e40af' },
  Writing:      { border: '#14b8a6', bg: '#f0fdfa', text: '#115e59' },
  Security:     { border: '#ef4444', bg: '#fef2f2', text: '#991b1b' },
  Logistics:    { border: '#64748b', bg: '#f8fafc', text: '#1e293b' },
  Construction: { border: '#f97316', bg: '#fff7ed', text: '#9a3412' },
  Hospitality:  { border: '#ec4899', bg: '#fdf2f8', text: '#9d174d' },
  Retail:       { border: '#06b6d4', bg: '#ecfeff', text: '#155e75' },
  Facility:     { border: '#6b7280', bg: '#f9fafb', text: '#374151' },
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const ALL_JOBS = [
  // ── Skilled roles ──────────────────────────────────────────────────────────
  { id: 1,  title: 'Backend Engineer (Node.js)',   company: 'Syarpa Inc.',      location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['Node.js','PostgreSQL','REST APIs'],              salary: '₦300k – ₦450k', posted: 2,  featured: true  },
  { id: 2,  title: 'Frontend Developer (React)',   company: 'Paystack',         location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['React','TypeScript','Tailwind CSS'],             salary: '₦350k – ₦500k', posted: 5,  featured: false },
  { id: 3,  title: 'Mobile Engineer (Flutter)',    company: 'Moniepoint',       location: 'Remote',        locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Flutter','Dart','Firebase'],                     salary: '₦280k – ₦400k', posted: 7,  featured: false },
  { id: 4,  title: 'DevOps Specialist',           company: 'Interswitch',      location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['AWS','Docker','Kubernetes'],                     salary: '₦400k – ₦600k', posted: 1,  featured: true  },
  { id: 5,  title: 'UI/UX Product Designer',      company: 'PiggyVest',        location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Design',       skills: ['Figma','Prototyping','User Research'],           salary: '₦250k – ₦380k', posted: 3,  featured: false },
  { id: 6,  title: 'Data Analyst',                company: 'Helium Health',    location: 'Remote, NG',    locType: 'Remote',  type: 'Contract',  status: 'Open',    workerType: 'skilled',   category: 'Data',         skills: ['SQL','Python','Tableau'],                        salary: '₦200k – ₦300k', posted: 4,  featured: false },
  { id: 7,  title: 'QA Automation Engineer',      company: 'Brass Banking',    location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Selenium','Jest','Cypress'],                     salary: '₦220k – ₦340k', posted: 9,  featured: false },
  { id: 8,  title: 'Product Manager',             company: 'Reliance Health',  location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Management',   skills: ['Agile','Roadmapping','Stakeholder Mgmt'],       salary: '₦400k – ₦650k', posted: 6,  featured: true  },
  { id: 9,  title: 'Cybersecurity Analyst',       company: 'MainOne',          location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Security',     skills: ['SIEM','Pen Testing','ISO 27001'],                salary: '₦350k – ₦500k', posted: 2,  featured: false },
  { id: 10, title: 'Technical Writer',            company: 'Syarpa Inc.',      location: 'Remote',        locType: 'Remote',  type: 'Part-time', status: 'Open',    workerType: 'skilled',   category: 'Writing',      skills: ['API Docs','Markdown','Dev Portals'],             salary: '₦80k – ₦150k',  posted: 11, featured: false },
  { id: 11, title: 'Python Django Developer',     company: 'Peeps Inc.',       location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Python','Django','PostgreSQL'],                  salary: '₦280k – ₦400k', posted: 3,  featured: false },
  { id: 12, title: 'Cloud Architect (AWS)',       company: 'Andela',           location: 'Remote',        locType: 'Remote',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['AWS','Terraform','Microservices'],               salary: '₦500k – ₦800k', posted: 1,  featured: true  },
  { id: 13, title: 'Machine Learning Engineer',   company: 'Data Science NG',  location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Contract',  status: 'Open',    workerType: 'skilled',   category: 'Data',         skills: ['PyTorch','Scikit-learn','MLOps'],                salary: '₦450k – ₦700k', posted: 4,  featured: false },
  { id: 14, title: 'Golang Software Engineer',    company: 'Kuda Bank',        location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Go','gRPC','Microservices'],                     salary: '₦380k – ₦550k', posted: 8,  featured: false },
  { id: 15, title: 'Scrum Master',                company: 'Flutterwave',      location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Management',   skills: ['Agile','Jira','Sprint Planning'],                salary: '₦300k – ₦430k', posted: 5,  featured: false },
  // ── Unskilled / trade roles ────────────────────────────────────────────────
  { id: 16, title: 'Delivery Rider',              company: 'GIG Logistics',    location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ['Bike Riding','Navigation','Customer Care'],      salary: '₦60k – ₦90k',   posted: 1,  featured: false },
  { id: 17, title: 'Security Guard',              company: 'G4S Nigeria',      location: 'Abuja, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Security',     skills: ['Surveillance','Access Control','Reporting'],     salary: '₦55k – ₦75k',   posted: 2,  featured: false },
  { id: 18, title: 'Office Cleaner',              company: 'Clean Co. NG',     location: 'Lagos, NG',     locType: 'On-site', type: 'Part-time', status: 'Open',    workerType: 'unskilled', category: 'Facility',     skills: ['Cleaning','Sanitisation','Punctuality'],         salary: '₦30k – ₦50k',   posted: 3,  featured: false },
  { id: 19, title: 'Warehouse Associate',         company: 'Jumia Logistics',  location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ['Inventory','Heavy Lifting','Coordination'],      salary: '₦65k – ₦85k',   posted: 4,  featured: false },
  { id: 20, title: 'Kitchen Assistant',           company: 'Eko Hotels',       location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Hospitality',  skills: ['Food Handling','Hygiene','Teamwork'],            salary: '₦45k – ₦65k',   posted: 6,  featured: false },
  { id: 21, title: 'Carpenter (Site Work)',       company: 'Julius Berger',    location: 'Abuja, NG',     locType: 'On-site', type: 'Contract',  status: 'Open',    workerType: 'unskilled', category: 'Construction', skills: ['Carpentry','Measurement','Blueprint Reading'],   salary: '₦80k – ₦120k',  posted: 2,  featured: false },
  { id: 22, title: 'Corporate Driver',            company: 'Zenith Bank',      location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ["Driver's License",'Defensive Driving','Lagos Routes'], salary: '₦75k – ₦100k', posted: 5, featured: false },
  { id: 23, title: 'Retail Sales Associate',      company: 'Shoprite Nigeria', location: 'Ikeja, Lagos',  locType: 'On-site', type: 'Part-time', status: 'Open',    workerType: 'unskilled', category: 'Retail',       skills: ['Customer Service','Cash Handling','Stocking'],   salary: '₦40k – ₦60k',   posted: 7,  featured: false },
];

// ─── Filter pill row ──────────────────────────────────────────────────────────

function FilterRow({ label, options, value, onChange, accent }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold text-gray-400 min-w-fit">{label}</span>
      {options.map(opt => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
              active
                ? accent
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-800'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Job card ─────────────────────────────────────────────────────────────────

function JobCard({ job, view }) {
  const cfg = CAT[job.category] || CAT.Facility;
  const isGrid = view === 'grid';

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-100 overflow-hidden
        hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
        ${isGrid ? 'flex flex-col' : 'flex flex-col sm:flex-row sm:items-center'}`}
      style={{ borderLeft: `4px solid ${cfg.border}` }}
    >
      {/* ── Main content ── */}
      <div className={`flex-1 min-w-0 p-4 md:p-5 ${isGrid ? '' : 'sm:pr-4'}`}>
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {job.featured && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold"
                  style={{ background: '#fef9c3', color: '#a16207' }}
                >
                  <Star size={10} fill="#ca8a04" stroke="none" />
                  Featured
                </span>
              )}
              <span
                className="px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: cfg.bg, color: cfg.text }}
              >
                {job.category}
              </span>
            </div>
            <h3 className="font-bold text-base text-zinc-900 leading-snug truncate">{job.title}</h3>
          </div>

          {/* Mobile-only status + salary */}
          {isGrid && (
            <StatusBadge status={job.status} />
          )}
        </div>

        {/* Company & Location */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium mb-3">
          <span className="flex items-center gap-1">
            <Building2 size={12} className="shrink-0" />
            {job.company}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <MapPin size={12} className="shrink-0" />
            {job.location}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <Clock size={12} className="shrink-0" />
            {job.posted === 1 ? 'Today' : `${job.posted}d ago`}
          </span>
        </div>

        {/* Skill chips */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {job.skills.map(s => (
            <span
              key={s}
              className="px-2 py-0.5 rounded text-xs font-medium"
              style={{ background: '#eef2ff', color: '#4338ca' }}
            >
              {s}
            </span>
          ))}
        </div>

        {/* Bottom meta row */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Job type */}
          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
            {job.type}
          </span>
          {/* Location type */}
          <span
            className="px-2 py-0.5 rounded text-xs font-medium"
            style={{
              background: job.locType === 'Remote' ? '#f0fdf4' : job.locType === 'Hybrid' ? '#faf5ff' : '#f8fafc',
              color:      job.locType === 'Remote' ? '#15803d' : job.locType === 'Hybrid' ? '#7e22ce'  : '#334155',
            }}
          >
            {job.locType}
          </span>
          {/* Worker type */}
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
            style={{
              background: job.workerType === 'skilled' ? '#eef2ff' : '#fff7ed',
              color:      job.workerType === 'skilled' ? '#4338ca' : '#c2410c',
            }}
          >
            {job.workerType === 'skilled'
              ? <GraduationCap size={10} />
              : <HardHat size={10} />}
            {job.workerType === 'skilled' ? 'Skilled' : 'Trade / Unskilled'}
          </span>
        </div>
      </div>

      {/* ── Right panel / Grid footer ── */}
      <div
        className={`flex gap-3 items-center shrink-0
          ${isGrid
            ? 'flex-row justify-between border-t border-gray-100 px-4 py-3'
            : 'flex-col sm:flex-row sm:flex-col items-start sm:items-end px-4 sm:px-5 py-4 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[160px]'
          }`}
      >
        <div>
          <div className="text-xs text-gray-400 font-medium mb-0.5">Monthly salary</div>
          <div className="text-sm font-extrabold text-gray-900">{job.salary}</div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {!isGrid && <StatusBadge status={job.status} />}
          <button
            disabled={job.status === 'Applied'}
            className={`px-5 py-2 text-xs font-bold rounded-xl transition-all ${
              job.status === 'Applied'
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-100'
            }`}
          >
            {job.status === 'Applied' ? (
              <span className="flex items-center gap-1">
                <CheckCircle size={12} /> Applied
              </span>
            ) : 'Apply Now'}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"
      style={{
        background: status === 'Open' ? '#f0fdf4' : '#eef2ff',
        color:      status === 'Open' ? '#15803d' : '#4338ca',
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: status === 'Open' ? '#16a34a' : '#6366f1' }}
      />
      {status}
    </span>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function JobsPage() {
  const [search,       setSearch]       = useState('');
  const [workerType,   setWorkerType]   = useState('all');
  const [jobType,      setJobType]      = useState('all');
  const [locationType, setLocationType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [catFilter,    setCatFilter]    = useState('all');
  const [view,         setView]         = useState('list');
  const [showFilters,  setShowFilters]  = useState(true);

  // Derived stats
  const totalOpen     = ALL_JOBS.filter(j => j.status === 'Open').length;
  const totalApplied  = ALL_JOBS.filter(j => j.status === 'Applied').length;
  const totalSkilled  = ALL_JOBS.filter(j => j.workerType === 'skilled').length;
  const totalTrade    = ALL_JOBS.filter(j => j.workerType === 'unskilled').length;
  const skilledPct    = Math.round((totalSkilled / ALL_JOBS.length) * 100);

  // Filter logic
  const filtered = useMemo(() => ALL_JOBS.filter(j => {
    if (search) {
      const q = search.toLowerCase();
      if (![j.title, j.company, ...j.skills].some(s => s.toLowerCase().includes(q))) return false;
    }
    if (workerType   !== 'all' && j.workerType !== workerType)   return false;
    if (jobType      !== 'all' && j.type       !== jobType)      return false;
    if (locationType !== 'all' && j.locType    !== locationType) return false;
    if (statusFilter !== 'all' && j.status     !== statusFilter) return false;
    if (catFilter    !== 'all' && j.category   !== catFilter)    return false;
    return true;
  }), [search, workerType, jobType, locationType, statusFilter, catFilter]);

  const hasActive = search || [workerType, jobType, locationType, statusFilter, catFilter].some(f => f !== 'all');

  const clearAll = () => {
    setSearch(''); setWorkerType('all'); setJobType('all');
    setLocationType('all'); setStatusFilter('all'); setCatFilter('all');
  };

  const allCategories = [...new Set(ALL_JOBS.map(j => j.category))].sort();

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 space-y-5">

      {/* ── Gradient stats banner ──────────────────────────────────────────── */}
      <div
        className="rounded-2xl overflow-hidden p-6 md:p-8 text-white"
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #111827 55%, #1e1b4b 100%)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          {/* Left: headline */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Briefcase size={18} style={{ color: '#6ee7b7' }} />
              <span className="text-emerald-300 text-xs font-bold tracking-widest">OPEN POSITIONS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
              Explore {ALL_JOBS.length} Vetted Roles
            </h2>
            <p className="text-sm" style={{ color: '#94a3b8' }}>
              Across Nigeria — skilled professionals and trade workers welcome.
            </p>
          </div>

          {/* Right: stats grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {[
              { label: 'Total Jobs',  value: ALL_JOBS.length, icon: <Briefcase size={14} />,   color: '#6ee7b7' },
              { label: 'Open Now',    value: totalOpen,        icon: <TrendingUp size={14} />,  color: '#a5f3fc' },
              { label: 'Applied',     value: totalApplied,     icon: <CheckCircle size={14} />, color: '#c4b5fd' },
              { label: 'Featured',    value: ALL_JOBS.filter(j => j.featured).length, icon: <Star size={14} />, color: '#fde68a' },
            ].map(s => (
              <div key={s.label} className="rounded-xl px-4 py-3" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-1.5 mb-1" style={{ color: s.color }}>
                  {s.icon}
                  <span className="text-xs font-semibold">{s.label}</span>
                </div>
                <div className="text-2xl font-extrabold">{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Balance bar: skilled vs trade ─────────────────────────────── */}
        <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="flex items-center gap-1.5" style={{ color: '#6ee7b7' }}>
              <GraduationCap size={13} /> Skilled — {totalSkilled} roles ({skilledPct}%)
            </span>
            <span className="flex items-center gap-1.5" style={{ color: '#fbbf24' }}>
              Trade / Unskilled — {totalTrade} roles ({100 - skilledPct}%)
              <HardHat size={13} />
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.12)' }}>
            <div className="h-full rounded-full" style={{
              width: `${skilledPct}%`,
              background: 'linear-gradient(to right, #10b981, #6366f1)',
            }} />
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: '#64748b' }}>
            <span style={{ color: '#6ee7b7' }}>■</span>
            <span style={{ color: '#94a3b8' }}>Skilled professionals</span>
            <span style={{ color: '#fbbf24' }}>■</span>
            <span style={{ color: '#94a3b8' }}>Trade & unskilled workers</span>
          </div>
        </div>
      </div>

      {/* ── Search + view toggle ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by title, company or skill…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
                       focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400
                       placeholder-gray-400 text-gray-900"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold
              border transition-all ${showFilters
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
          >
            <SlidersHorizontal size={14} /> Filters
            {hasActive && (
              <span className={`w-4 h-4 rounded-full text-center leading-4 text-xs font-bold
                ${showFilters ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'}`}>
                !
              </span>
            )}
          </button>

          {/* View toggle */}
          <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
            {[['list', <LayoutList size={15} />], ['grid', <LayoutGrid size={15} />]].map(([v, icon]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-2.5 transition-colors ${
                  view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Filter panel ──────────────────────────────────────────────────── */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 space-y-3.5">
          <FilterRow
            label="Worker type"
            value={workerType}
            onChange={setWorkerType}
            options={[
              { value: 'all',       label: 'All Workers'   },
              { value: 'skilled',   label: '🎓 Skilled'    },
              { value: 'unskilled', label: '🪖 Trade / Unskilled' },
            ]}
            accent={false}
          />
          <div className="h-px bg-gray-100" />
          <FilterRow
            label="Job type"
            value={jobType}
            onChange={setJobType}
            options={[
              { value: 'all',       label: 'All Types'  },
              { value: 'Full-time', label: 'Full-time'  },
              { value: 'Part-time', label: 'Part-time'  },
              { value: 'Contract',  label: 'Contract'   },
            ]}
            accent
          />
          <div className="h-px bg-gray-100" />
          <FilterRow
            label="Location"
            value={locationType}
            onChange={setLocationType}
            options={[
              { value: 'all',      label: 'Anywhere' },
              { value: 'Remote',   label: 'Remote'   },
              { value: 'Hybrid',   label: 'Hybrid'   },
              { value: 'On-site',  label: 'On-site'  },
            ]}
            accent
          />
          <div className="h-px bg-gray-100" />
          <FilterRow
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all',     label: 'All'      },
              { value: 'Open',    label: '🟢 Open'   },
              { value: 'Applied', label: '🔵 Applied' },
            ]}
            accent={false}
          />
          <div className="h-px bg-gray-100" />
          {/* Category multi-select pills */}
          <div className="flex items-start gap-2 flex-wrap">
            <span className="text-xs font-semibold text-gray-400 mt-1 min-w-fit">Category</span>
            {['all', ...allCategories].map(c => {
              const cfg = c === 'all' ? null : CAT[c];
              const active = catFilter === c;
              return (
                <button
                  key={c}
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                    active ? 'text-white shadow-sm' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                  }`}
                  style={active && cfg ? { background: cfg.border, borderColor: cfg.border } :
                         active ? { background: '#111827', borderColor: '#111827' } : {}}
                >
                  {c === 'all' ? 'All Categories' : c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Results bar ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm text-gray-500">
          <span className="font-bold text-gray-900">{filtered.length}</span>{' '}
          {filtered.length === 1 ? 'position' : 'positions'} found
          {hasActive && (
            <span className="ml-1 text-gray-400">
              (of {ALL_JOBS.length} total)
            </span>
          )}
        </div>
        {hasActive && (
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600
                       hover:text-indigo-800 transition-colors"
          >
            <X size={13} /> Clear all filters
          </button>
        )}
      </div>

      {/* ── Job cards ─────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Briefcase size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-base font-semibold text-gray-500">No positions match your filters</p>
          <p className="text-sm mt-1">Try adjusting your search or clearing some filters.</p>
          <button
            onClick={clearAll}
            className="mt-4 px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className={view === 'grid'
          ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4'
          : 'flex flex-col gap-3'
        }>
          {filtered.map(job => (
            <JobCard key={job.id} job={job} view={view} />
          ))}
        </div>
      )}
    </div>
  );
}
