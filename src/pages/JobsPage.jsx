import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, MapPin, Search, X, Clock,
  LayoutList, LayoutGrid, ExternalLink,
  Briefcase, SlidersHorizontal, Globe,
  RefreshCcw, ChevronLeft, ChevronRight,
  AlertCircle, Wifi, Sparkles
} from 'lucide-react';

import AuthenticatedFooter from '../components/AuthenticatedFooter';
import { trackJobClick, getJobClickCounts } from '../api/jobClicks';
// ─── API ──────────────────────────────────────────────────────────────────────

// const API_BASE = 'https://hr-backend-0odh.onrender.com/api/v1/jobs/all';
const API_BASE = 'https://hr-backend-yrwl.onrender.com/api/v1/jobs/all';
// const API_BASE =
//   "http://localhost:5000/api/v1/jobs/all";
// ─── Category config ──────────────────────────────────────────────────────────

const CAT = {
  Engineering: { border: '#6366f1', bg: '#eef2ff', text: '#3730a3' },
  Design: { border: '#a855f7', bg: '#faf5ff', text: '#6b21a8' },
  Data: { border: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
  Management: { border: '#3b82f6', bg: '#eff6ff', text: '#1e40af' },
  Security: { border: '#ef4444', bg: '#fef2f2', text: '#991b1b' },
  DevOps: { border: '#14b8a6', bg: '#f0fdfa', text: '#0f766e' },
  Sales: { border: '#f97316', bg: '#fff7ed', text: '#9a3412' },
  Marketing: { border: '#ec4899', bg: '#fdf2f8', text: '#9d174d' },
  HR: { border: '#06b6d4', bg: '#ecfeff', text: '#155e75' },
  Finance: { border: '#65a30d', bg: '#f7fee7', text: '#3f6212' },
  Other: { border: '#6b7280', bg: '#f9fafb', text: '#374151' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function deriveCategory(title = '', tags = []) {
  const t = [title, ...tags].join(' ').toLowerCase();
  if (/\bdesign\b|figma|ui\/ux|\bux\b|creative director/i.test(t)) return 'Design';
  if (/\bdata\b|analytics|machine learning|\bml\b|\bai\b|data scientist|tableau|spark/i.test(t)) return 'Data';
  if (/product manager|scrum master|programme manager|project manager/i.test(t)) return 'Management';
  if (/security|cyber|penetration|soc analyst|infosec/i.test(t)) return 'Security';
  if (/devops|sre|cloud|aws|azure|gcp|kubernetes|terraform|infrastructure/i.test(t)) return 'DevOps';
  if (/\bsales\b|business development|account executive/i.test(t)) return 'Sales';
  if (/marketing|seo|growth hacking|content|social media|\bbrand\b/i.test(t)) return 'Marketing';
  if (/\bhr\b|human resources|recruitment|talent acquisition|people ops/i.test(t)) return 'HR';
  if (/finance|accounting|\btax\b|audit|controller|\bcfo\b/i.test(t)) return 'Finance';
  if (/engineer|developer|programmer|architect|backend|frontend|fullstack|full.stack|react|angular|vue|node|python|java(?!script)|php|ruby|golang|rust|swift|kotlin|flutter|mobile|ios|android/i.test(t)) return 'Engineering';
  return 'Other';
}

function normalizeJobType(jobTypes = []) {
  if (!jobTypes?.length) return null;
  const map = { full_time: 'Full-time', part_time: 'Part-time', contract: 'Contract', internship: 'Internship', freelance: 'Freelance' };
  return map[jobTypes[0]] ?? jobTypes[0];
}

function formatPosted(createdAt) {
  if (!createdAt) return null;
  const d = typeof createdAt === 'number' ? new Date(createdAt * 1000) : new Date(createdAt);
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
      style={{ borderLeft: '4px solid #e5e7eb' }}
    >
      <div className="p-4 md:p-5 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 space-y-3">
          <div className="flex gap-2">
            <div className="h-5 w-20 bg-gray-200 rounded-full" />
            <div className="h-5 w-16 bg-gray-200 rounded-full" />
            <div className="h-5 w-14 bg-gray-200 rounded-full" />
          </div>
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-100 rounded w-1/2" />
          <div className="h-4 bg-gray-100 rounded w-2/3" />
          <div className="flex gap-2 pt-1">
            {[16, 20, 14].map(w => (
              <div key={w} className={`h-5 w-${w} bg-gray-100 rounded-full`} />
            ))}
          </div>
        </div>
        <div className="sm:w-36 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
          <div className="h-4 w-16 bg-gray-100 rounded" />
          <div className="h-8 w-28 bg-gray-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── Small badge components ────────────────────────────────────────────────────

function RemoteBadge({ remote }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
      style={{ background: remote ? '#f0fdf4' : '#f8fafc', color: remote ? '#15803d' : '#334155' }}
    >
      {remote ? <Wifi size={10} /> : <MapPin size={10} />}
      {remote ? 'Remote' : 'On-site'}
    </span>
  );
}

function TypeBadge({ type }) {
  if (!type) return null;
  return (
    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
      {type}
    </span>
  );
}

// ─── Filter row ───────────────────────────────────────────────────────────────

function FilterRow({ label, options, value, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold text-gray-400 min-w-fit">{label}</span>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${value === opt.value
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
            : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400 hover:text-gray-800'
            }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ─── Job card ─────────────────────────────────────────────────────────────────

function JobCard({ job, view, clickCount }) {
  const category = deriveCategory(job.title, job.tags);
  const cfg = CAT[category] ?? CAT.Other;
  const jobType = normalizeJobType(job.job_types);
  const preview = stripHtml(job.description).slice(0, 180);
  const posted = formatPosted(job.createdAt);
  const isGrid = view === 'grid';

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-100 overflow-hidden
        hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
        ${isGrid ? 'flex flex-col' : 'flex flex-col sm:flex-row sm:items-stretch'}`}
      style={{ borderLeft: `4px solid ${cfg.border}` }}
    >
      {/* ── Main info ── */}
      <div className={`flex-1 min-w-0 p-4 md:p-5 ${!isGrid ? 'sm:pr-4' : ''}`}>

        {/* Badge row */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: cfg.bg, color: cfg.text }}
          >
            {category}
          </span>
          <TypeBadge type={jobType} />
          <RemoteBadge remote={job.remote} />
        </div>

        {/* Title */}
        <h3 className="font-bold text-base text-zinc-900 leading-snug mb-1.5 line-clamp-2">
          {job.title}
        </h3>

        {/* Company / location / time */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium mb-3">
          <span className="flex items-center gap-1 min-w-0">
            <Building2 size={12} className="shrink-0" />
            <span className="truncate">{job.company}</span>
          </span>
          {job.location && (
            <span className="flex items-center gap-1 shrink-0">
              <MapPin size={12} className="shrink-0" />
              {job.location}
            </span>
          )}
          {posted && (
            <span className="flex items-center gap-1 shrink-0">
              <Clock size={12} className="shrink-0" />
              {posted}
            </span>
          )}
        </div>

        {/* Description preview — list view only */}
        {!isGrid && preview && (
          <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-3">
            {preview}
          </p>
        )}

        {/* Skill tags */}
        {job.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {job.tags.slice(0, 5).map(tag => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded text-xs font-medium"
                style={{ background: '#f0fdf4', color: '#15803d' }}
              >
                {tag}
              </span>
            ))}
            {job.tags.length > 5 && (
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-400">
                +{job.tags.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Right panel ── */}
      <div
        className={`flex shrink-0 items-center gap-3
          ${isGrid
            ? 'flex-row justify-between border-t border-gray-100 px-4 py-3'
            : 'flex-row sm:flex-col sm:items-end sm:justify-center px-4 sm:px-5 py-3 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[148px]'
          }`}
      >
        {/* Source label */}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Globe size={11} />
          {/* <span>Arbeitnow</span> */}
          <span className="capitalize">
            {job.source}
          </span>
        </div>

        {/* Click count — LinkedIn-style social proof */}
        {clickCount > 0 && (
          <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">
            {clickCount} {clickCount === 1 ? 'person' : 'people'} clicked Apply
          </span>
        )}

        {/* Apply */}
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700
                     text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap"
        >
          Apply Now <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ meta, page, onPageChange, loading }) {
  if (!meta) return null;
  const last = meta.last_page ?? 1;
  const start = Math.max(1, page - 2);
  const end = Math.min(last, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const btn = (label, action, disabled) => (
    <button
      onClick={action}
      disabled={disabled || loading}
      className="p-2 rounded-lg border border-gray-200 text-gray-500 transition-all
                 hover:border-emerald-400 hover:text-emerald-600
                 disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {label}
    </button>
  );

  return (
    <div className="flex items-center justify-center gap-1.5 pt-2 pb-4 flex-wrap">
      {btn(<ChevronLeft size={15} />, () => onPageChange(page - 1), page <= 1)}

      {start > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="w-8 h-8 text-xs font-semibold rounded-lg border border-gray-200 hover:border-emerald-400 hover:text-emerald-600 transition-all">1</button>
          {start > 2 && <span className="text-gray-400 text-sm px-1">…</span>}
        </>
      )}

      {pages.map(p => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          disabled={loading}
          className={`w-8 h-8 text-xs font-semibold rounded-lg border transition-all ${p === page
            ? 'bg-emerald-600 text-white border-emerald-600'
            : 'border-gray-200 text-gray-600 hover:border-emerald-400 hover:text-emerald-600'
            }`}
        >
          {p}
        </button>
      ))}

      {end < last && (
        <>
          {end < last - 1 && <span className="text-gray-400 text-sm px-1">…</span>}
          <button onClick={() => onPageChange(last)} className="w-8 h-8 text-xs font-semibold rounded-lg border border-gray-200 hover:border-emerald-400 hover:text-emerald-600 transition-all">{last}</button>
        </>
      )}

      {btn(<ChevronRight size={15} />, () => onPageChange(page + 1), page >= last)}

      <span className="text-xs text-gray-400 ml-2">
        Page {page}{last > 1 ? ` of ${last}` : ''}
      </span>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function JobsPage() {
  const navigate = useNavigate();
  const [access, setAccess] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState('all');
  const [locationType, setLocationType] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [view, setView] = useState('list');
  const [showFilters, setShowFilters] = useState(true);
  const [clickCounts, setClickCounts] = useState({});

  // ── Fetch ──────────────────────────────────────────────────────────────────

  // const fetchJobs = async (p = 1) => {
  //   setLoading(true);
  //   setError(null);
  //   try {
  //     const res = await fetch(`${API_BASE}?page=${p}`);
  //     if (!res.ok) throw new Error(`HTTP ${res.status}`);
  //     const json = await res.json();
  //     setJobs(json.data ?? []);
  //     setMeta(json.meta ?? null);
  //   } catch (err) {
  //     setError('Could not load jobs. Please check your connection and try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const fetchJobs = async (p = 1) => {
  //   console.log("fetchJobs() was called");
  //   setLoading(true);
  //   setError(null);

  //   try {
  //     // const res = await fetch(`${API_BASE}?page=${p}`, {
  //     //   credentials: "include",
  //     //   headers: {
  //     //     Accept: "application/json",
  //     //   },
  //     // });

  //     // const token = localStorage.getItem("authToken");

  //     // console.log("Token:", token);

  //     // const headers = {
  //     //   Accept: "application/json",
  //     //   ...(token && {
  //     //     Authorization: `Bearer ${token}`,
  //     //   }),
  //     // };

  //     // console.log("Headers:", headers);

  //     const res = await fetch(`${API_BASE}?page=${p}`, {
  //       credentials: "include",
  //       headers: {
  //         Accept: "application/json",
  //         ...(token && {
  //           Authorization: `Bearer ${token}`,
  //         }),
  //       },
  //     });

  //     if (!res.ok) {
  //       throw new Error(`HTTP ${res.status}`);
  //     }

  //     const json = await res.json();

  //     setJobs(json.jobs ?? []);
  //     setAccess(json.access ?? null);

  //     // Use pagination if your backend returns it.
  //     setMeta(json.pagination ?? null);

  //   } catch (err) {
  //     console.error(err);

  //     setError(
  //       "Could not load jobs. Please check your connection and try again."
  //     );
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchJobs = async (p = 1) => {
    console.log("fetchJobs() was called");

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}?page=${p}`, {
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      console.log(json);

      setJobs(json.results ?? []);
      setAccess(json.access ?? null);
      setMeta(json.pagination ?? null);

      // Batch-fetch click counts for this page's jobs
      const pairs = (json.results ?? [])
        .filter((j) => j.source && j.id)
        .map((j) => `${j.source}:${j.id}`);
      getJobClickCounts(pairs).then(setClickCounts).catch(() => { });

    } catch (err) {
      console.error(err);

      setError(
        "Could not load jobs. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(page); }, [page]);

  const handlePageChange = (p) => {
    setPage(p);
    // Scroll to top of jobs section smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Derived stats ─────────────────────────────────────────────────────────

  const remoteCount = jobs.filter(j => j.remote).length;
  const onsiteCount = jobs.filter(j => !j.remote).length;
  const uniqueCompanies = new Set(jobs.map(j => j.company)).size;

  // Dynamic category list from what's actually on this page
  const allCategories = useMemo(
    () => [...new Set(jobs.map(j => deriveCategory(j.title, j.tags)))].sort(),
    [jobs]
  );

  // ── Client-side filter ────────────────────────────────────────────────────

  const filtered = useMemo(() => jobs.filter(j => {
    if (search) {
      const q = search.toLowerCase();
      const hay = [j.title, j.company, ...(j.tags ?? [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (locationType === 'Remote' && !j.remote) return false;
    if (locationType === 'On-site' && j.remote) return false;
    if (jobType !== 'all' && normalizeJobType(j.job_types) !== jobType) return false;
    if (catFilter !== 'all' && deriveCategory(j.title, j.tags) !== catFilter) return false;
    return true;
  }), [jobs, search, locationType, jobType, catFilter]);

  const hasActive = search || locationType !== 'all' || jobType !== 'all' || catFilter !== 'all';
  const clearAll = () => { setSearch(''); setJobType('all'); setLocationType('all'); setCatFilter('all'); };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <React.Fragment>
      <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 space-y-5">

        {/* ── Stats / header banner ─────────────────────────────────────────── */}
        <div
          className="rounded-2xl overflow-hidden p-6 md:p-8 text-white"
          style={{ background: 'linear-gradient(135deg, #064e3b 0%, #111827 60%, #0f172a 100%)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">

            {/* Left: title */}
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{ background: 'rgba(110,231,183,0.15)', color: '#6ee7b7', border: '1px solid rgba(110,231,183,0.25)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE · SIGNUP.COM.NG JOB BOARD
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
                {meta?.total
                  ? `${meta.total.toLocaleString()} Positions Available`
                  : 'Live Job Listings'}
              </h2>
              <p className="text-sm" style={{ color: '#94a3b8' }}>
                English-language roles worldwide · page {page}{meta?.last_page ? ` of ${meta.last_page}` : ''} · More job sources coming soon
              </p>
            </div>

            {/* Right: stat tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              {[
                { label: 'This Page', value: jobs.length, icon: <Briefcase size={13} />, color: '#6ee7b7' },
                { label: 'Remote', value: remoteCount, icon: <Wifi size={13} />, color: '#a5f3fc' },
                { label: 'On-site', value: onsiteCount, icon: <MapPin size={13} />, color: '#fde68a' },
                { label: 'Companies', value: uniqueCompanies, icon: <Building2 size={13} />, color: '#c4b5fd' },
              ].map(s => (
                <div
                  key={s.label}
                  className="rounded-xl px-4 py-3"
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <div className="flex items-center gap-1.5 mb-1" style={{ color: s.color }}>
                    {s.icon}
                    <span className="text-xs font-semibold">{s.label}</span>
                  </div>
                  {loading
                    ? <div className="h-6 w-8 bg-white/20 rounded animate-pulse mt-0.5" />
                    : <div className="text-2xl font-extrabold">{s.value}</div>
                  }
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── HRNexus native jobs CTA ───────────────────────────────────────── */}
        <div className="bg-white border border-emerald-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <Sparkles size={18} className="text-emerald-600" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Prefer roles you can track end-to-end?
              </h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed max-w-lg">
                These listings link out to external sites. For jobs posted directly on HRNexus — where you can 1-click apply, save to your wishlist, and track your application status — check out Platform Jobs.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard/platform-jobs')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700
               text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap shrink-0"
          >
            Browse Platform Jobs
          </button>
        </div>

        {/* ── Search + controls ─────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title, company or tag…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
                       focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400
                       placeholder-gray-400 text-gray-900"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">

            {/* Refresh */}
            <button
              onClick={() => fetchJobs(page)}
              disabled={loading}
              title="Refresh"
              className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-500
                       hover:border-emerald-400 hover:text-emerald-600 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCcw size={15} className={loading ? 'animate-spin' : ''} />
            </button>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(f => !f)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold
              border transition-all ${showFilters
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
                }`}
            >
              <SlidersHorizontal size={14} />
              Filters
              {hasActive && (
                <span
                  className={`w-4 h-4 rounded-full text-center text-xs font-bold leading-4 ${showFilters ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'
                    }`}
                >
                  !
                </span>
              )}
            </button>

            {/* View toggle */}
            <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
              {[
                ['list', <LayoutList size={15} />],
                ['grid', <LayoutGrid size={15} />],
              ].map(([v, icon]) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-2.5 transition-colors ${view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'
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
              label="Location"
              value={locationType}
              onChange={setLocationType}
              options={[
                { value: 'all', label: 'Anywhere' },
                { value: 'Remote', label: '🌐 Remote' },
                { value: 'On-site', label: '🏢 On-site' },
              ]}
            />
            <div className="h-px bg-gray-100" />
            <FilterRow
              label="Job type"
              value={jobType}
              onChange={setJobType}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'Full-time', label: 'Full-time' },
                { value: 'Part-time', label: 'Part-time' },
                { value: 'Contract', label: 'Contract' },
                { value: 'Internship', label: 'Internship' },
                { value: 'Freelance', label: 'Freelance' },
              ]}
            />
            {/* Category — only renders once jobs have loaded */}
            {!loading && allCategories.length > 0 && (
              <>
                <div className="h-px bg-gray-100" />
                <div className="flex items-start gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-gray-400 mt-1 min-w-fit">Category</span>
                  {['all', ...allCategories].map(c => {
                    const cfg = c !== 'all' ? (CAT[c] ?? null) : null;
                    const active = catFilter === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setCatFilter(c)}
                        className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${active ? 'text-white shadow-sm' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                          }`}
                        style={
                          active && cfg
                            ? { background: cfg.border, borderColor: cfg.border }
                            : active
                              ? { background: '#111827', borderColor: '#111827' }
                              : {}
                        }
                      >
                        {c === 'all' ? 'All Categories' : c}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Results count ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3 min-h-[24px]">
          <p className="text-sm text-gray-500">
            {loading ? (
              <span className="inline-block h-4 w-40 bg-gray-200 rounded animate-pulse" />
            ) : (
              <>
                <span className="font-bold text-gray-900">{filtered.length}</span>
                {' '}{filtered.length === 1 ? 'position' : 'positions'}
                {hasActive && <span className="text-gray-400"> of {jobs.length} on this page</span>}
              </>
            )}
          </p>
          {hasActive && !loading && (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-800 transition-colors"
            >
              <X size={13} /> Clear filters
            </button>
          )}
        </div>

        {/* ── Main content ──────────────────────────────────────────────────── */}
        {error ? (
          /* Error state */
          <div className="flex flex-col items-center py-20 text-center">
            <AlertCircle size={44} className="text-red-400 mb-3 opacity-60" />
            <p className="text-base font-semibold text-gray-700 mb-1">Couldn't load jobs</p>
            <p className="text-sm text-gray-400 mb-5 max-w-sm">{error}</p>
            <button
              onClick={() => fetchJobs(page)}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          /* Skeleton loading */
          <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          /* Empty state */
          <div className="text-center py-20">
            <Briefcase size={44} className="mx-auto mb-3 text-gray-300" />
            <p className="text-base font-semibold text-gray-500 mb-1">No positions match your filters</p>
            <p className="text-sm text-gray-400">Try different keywords or clear some filters.</p>
            <button
              onClick={clearAll}
              className="mt-5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* Job cards */
          <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {/* {filtered.map(job => (
              <JobCard key={`${job.source}-${job.id}`} job={job} view={view} />
            ))} */}
            {filtered.map(job => (
              <JobCard
                key={`${job.source}-${job.id}`}
                job={job}
                view={view}
                clickCount={clickCounts[`${job.source}:${job.id}`]}
              />
            ))}
          </div>
        )}

        {/* ── TODO: Pagination ────────────────────────────────────────────────────── */}
        {/* {!error && !loading && filtered.length > 0 && (
        <Pagination
          meta={meta}
          page={page}
          onPageChange={handlePageChange}
          loading={loading}
        />
      )} */}

      </div>
      <AuthenticatedFooter />

    </React.Fragment>
  );
}



// import React, { useState, useMemo } from 'react';
// import {
//   Building2, MapPin, Search, X, Star, Clock, ArrowLeft,
//   LayoutList, LayoutGrid, GraduationCap, HardHat,
//   Briefcase, TrendingUp, Users, CheckCircle, SlidersHorizontal
// } from 'lucide-react';

// // ─── Category colour config ───────────────────────────────────────────────────

// const CAT = {
//   Engineering:  { border: '#6366f1', bg: '#eef2ff', text: '#3730a3' },
//   Design:       { border: '#a855f7', bg: '#faf5ff', text: '#6b21a8' },
//   Data:         { border: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
//   Management:   { border: '#3b82f6', bg: '#eff6ff', text: '#1e40af' },
//   Writing:      { border: '#14b8a6', bg: '#f0fdfa', text: '#115e59' },
//   Security:     { border: '#ef4444', bg: '#fef2f2', text: '#991b1b' },
//   Logistics:    { border: '#64748b', bg: '#f8fafc', text: '#1e293b' },
//   Construction: { border: '#f97316', bg: '#fff7ed', text: '#9a3412' },
//   Hospitality:  { border: '#ec4899', bg: '#fdf2f8', text: '#9d174d' },
//   Retail:       { border: '#06b6d4', bg: '#ecfeff', text: '#155e75' },
//   Facility:     { border: '#6b7280', bg: '#f9fafb', text: '#374151' },
// };

// // ─── Data ─────────────────────────────────────────────────────────────────────

// const ALL_JOBS = [
//   // ── Skilled roles ──────────────────────────────────────────────────────────
//   { id: 1,  title: 'Backend Engineer (Node.js)',   company: 'Syarpa Inc.',      location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['Node.js','PostgreSQL','REST APIs'],              salary: '₦300k – ₦450k', posted: 2,  featured: true  },
//   { id: 2,  title: 'Frontend Developer (React)',   company: 'Paystack',         location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['React','TypeScript','Tailwind CSS'],             salary: '₦350k – ₦500k', posted: 5,  featured: false },
//   { id: 3,  title: 'Mobile Engineer (Flutter)',    company: 'Moniepoint',       location: 'Remote',        locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Flutter','Dart','Firebase'],                     salary: '₦280k – ₦400k', posted: 7,  featured: false },
//   { id: 4,  title: 'DevOps Specialist',           company: 'Interswitch',      location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['AWS','Docker','Kubernetes'],                     salary: '₦400k – ₦600k', posted: 1,  featured: true  },
//   { id: 5,  title: 'UI/UX Product Designer',      company: 'PiggyVest',        location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Design',       skills: ['Figma','Prototyping','User Research'],           salary: '₦250k – ₦380k', posted: 3,  featured: false },
//   { id: 6,  title: 'Data Analyst',                company: 'Helium Health',    location: 'Remote, NG',    locType: 'Remote',  type: 'Contract',  status: 'Open',    workerType: 'skilled',   category: 'Data',         skills: ['SQL','Python','Tableau'],                        salary: '₦200k – ₦300k', posted: 4,  featured: false },
//   { id: 7,  title: 'QA Automation Engineer',      company: 'Brass Banking',    location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Selenium','Jest','Cypress'],                     salary: '₦220k – ₦340k', posted: 9,  featured: false },
//   { id: 8,  title: 'Product Manager',             company: 'Reliance Health',  location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Management',   skills: ['Agile','Roadmapping','Stakeholder Mgmt'],       salary: '₦400k – ₦650k', posted: 6,  featured: true  },
//   { id: 9,  title: 'Cybersecurity Analyst',       company: 'MainOne',          location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Security',     skills: ['SIEM','Pen Testing','ISO 27001'],                salary: '₦350k – ₦500k', posted: 2,  featured: false },
//   { id: 10, title: 'Technical Writer',            company: 'Syarpa Inc.',      location: 'Remote',        locType: 'Remote',  type: 'Part-time', status: 'Open',    workerType: 'skilled',   category: 'Writing',      skills: ['API Docs','Markdown','Dev Portals'],             salary: '₦80k – ₦150k',  posted: 11, featured: false },
//   { id: 11, title: 'Python Django Developer',     company: 'Peeps Inc.',       location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Python','Django','PostgreSQL'],                  salary: '₦280k – ₦400k', posted: 3,  featured: false },
//   { id: 12, title: 'Cloud Architect (AWS)',       company: 'Andela',           location: 'Remote',        locType: 'Remote',  type: 'Full-time', status: 'Open',    workerType: 'skilled',   category: 'Engineering',  skills: ['AWS','Terraform','Microservices'],               salary: '₦500k – ₦800k', posted: 1,  featured: true  },
//   { id: 13, title: 'Machine Learning Engineer',   company: 'Data Science NG',  location: 'Hybrid, Lagos', locType: 'Hybrid',  type: 'Contract',  status: 'Open',    workerType: 'skilled',   category: 'Data',         skills: ['PyTorch','Scikit-learn','MLOps'],                salary: '₦450k – ₦700k', posted: 4,  featured: false },
//   { id: 14, title: 'Golang Software Engineer',    company: 'Kuda Bank',        location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Engineering',  skills: ['Go','gRPC','Microservices'],                     salary: '₦380k – ₦550k', posted: 8,  featured: false },
//   { id: 15, title: 'Scrum Master',                company: 'Flutterwave',      location: 'Remote, NG',    locType: 'Remote',  type: 'Full-time', status: 'Applied', workerType: 'skilled',   category: 'Management',   skills: ['Agile','Jira','Sprint Planning'],                salary: '₦300k – ₦430k', posted: 5,  featured: false },
//   // ── Unskilled / trade roles ────────────────────────────────────────────────
//   { id: 16, title: 'Delivery Rider',              company: 'GIG Logistics',    location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ['Bike Riding','Navigation','Customer Care'],      salary: '₦60k – ₦90k',   posted: 1,  featured: false },
//   { id: 17, title: 'Security Guard',              company: 'G4S Nigeria',      location: 'Abuja, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Security',     skills: ['Surveillance','Access Control','Reporting'],     salary: '₦55k – ₦75k',   posted: 2,  featured: false },
//   { id: 18, title: 'Office Cleaner',              company: 'Clean Co. NG',     location: 'Lagos, NG',     locType: 'On-site', type: 'Part-time', status: 'Open',    workerType: 'unskilled', category: 'Facility',     skills: ['Cleaning','Sanitisation','Punctuality'],         salary: '₦30k – ₦50k',   posted: 3,  featured: false },
//   { id: 19, title: 'Warehouse Associate',         company: 'Jumia Logistics',  location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ['Inventory','Heavy Lifting','Coordination'],      salary: '₦65k – ₦85k',   posted: 4,  featured: false },
//   { id: 20, title: 'Kitchen Assistant',           company: 'Eko Hotels',       location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Hospitality',  skills: ['Food Handling','Hygiene','Teamwork'],            salary: '₦45k – ₦65k',   posted: 6,  featured: false },
//   { id: 21, title: 'Carpenter (Site Work)',       company: 'Julius Berger',    location: 'Abuja, NG',     locType: 'On-site', type: 'Contract',  status: 'Open',    workerType: 'unskilled', category: 'Construction', skills: ['Carpentry','Measurement','Blueprint Reading'],   salary: '₦80k – ₦120k',  posted: 2,  featured: false },
//   { id: 22, title: 'Corporate Driver',            company: 'Zenith Bank',      location: 'Lagos, NG',     locType: 'On-site', type: 'Full-time', status: 'Open',    workerType: 'unskilled', category: 'Logistics',    skills: ["Driver's License",'Defensive Driving','Lagos Routes'], salary: '₦75k – ₦100k', posted: 5, featured: false },
//   { id: 23, title: 'Retail Sales Associate',      company: 'Shoprite Nigeria', location: 'Ikeja, Lagos',  locType: 'On-site', type: 'Part-time', status: 'Open',    workerType: 'unskilled', category: 'Retail',       skills: ['Customer Service','Cash Handling','Stocking'],   salary: '₦40k – ₦60k',   posted: 7,  featured: false },
// ];

// // ─── Filter pill row ──────────────────────────────────────────────────────────

// function FilterRow({ label, options, value, onChange, accent }) {
//   return (
//     <div className="flex items-center gap-2 flex-wrap">
//       <span className="text-xs font-semibold text-gray-400 min-w-fit">{label}</span>
//       {options.map(opt => {
//         const active = value === opt.value;
//         return (
//           <button
//             key={opt.value}
//             onClick={() => onChange(opt.value)}
//             className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
//               active
//                 ? accent
//                   ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
//                   : 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
//                 : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-800'
//             }`}
//           >
//             {opt.label}
//           </button>
//         );
//       })}
//     </div>
//   );
// }

// // ─── Job card ─────────────────────────────────────────────────────────────────

// function JobCard({ job, view }) {
//   const cfg = CAT[job.category] || CAT.Facility;
//   const isGrid = view === 'grid';

//   return (
//     <div
//       className={`bg-white rounded-2xl border border-gray-100 overflow-hidden
//         hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
//         ${isGrid ? 'flex flex-col' : 'flex flex-col sm:flex-row sm:items-center'}`}
//       style={{ borderLeft: `4px solid ${cfg.border}` }}
//     >
//       {/* ── Main content ── */}
//       <div className={`flex-1 min-w-0 p-4 md:p-5 ${isGrid ? '' : 'sm:pr-4'}`}>
//         {/* Header row */}
//         <div className="flex items-start justify-between gap-2 mb-2">
//           <div className="min-w-0 flex-1">
//             <div className="flex flex-wrap items-center gap-2 mb-1">
//               {job.featured && (
//                 <span
//                   className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold"
//                   style={{ background: '#fef9c3', color: '#a16207' }}
//                 >
//                   <Star size={10} fill="#ca8a04" stroke="none" />
//                   Featured
//                 </span>
//               )}
//               <span
//                 className="px-2 py-0.5 rounded-full text-xs font-semibold"
//                 style={{ background: cfg.bg, color: cfg.text }}
//               >
//                 {job.category}
//               </span>
//             </div>
//             <h3 className="font-bold text-base text-zinc-900 leading-snug truncate">{job.title}</h3>
//           </div>

//           {/* Mobile-only status + salary */}
//           {isGrid && (
//             <StatusBadge status={job.status} />
//           )}
//         </div>

//         {/* Company & Location */}
//         <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium mb-3">
//           <span className="flex items-center gap-1">
//             <Building2 size={12} className="shrink-0" />
//             {job.company}
//           </span>
//           <span className="flex items-center gap-1 shrink-0">
//             <MapPin size={12} className="shrink-0" />
//             {job.location}
//           </span>
//           <span className="flex items-center gap-1 shrink-0">
//             <Clock size={12} className="shrink-0" />
//             {job.posted === 1 ? 'Today' : `${job.posted}d ago`}
//           </span>
//         </div>

//         {/* Skill chips */}
//         <div className="flex flex-wrap gap-1.5 mb-3">
//           {job.skills.map(s => (
//             <span
//               key={s}
//               className="px-2 py-0.5 rounded text-xs font-medium"
//               style={{ background: '#eef2ff', color: '#4338ca' }}
//             >
//               {s}
//             </span>
//           ))}
//         </div>

//         {/* Bottom meta row */}
//         <div className="flex flex-wrap items-center gap-2">
//           {/* Job type */}
//           <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
//             {job.type}
//           </span>
//           {/* Location type */}
//           <span
//             className="px-2 py-0.5 rounded text-xs font-medium"
//             style={{
//               background: job.locType === 'Remote' ? '#f0fdf4' : job.locType === 'Hybrid' ? '#faf5ff' : '#f8fafc',
//               color:      job.locType === 'Remote' ? '#15803d' : job.locType === 'Hybrid' ? '#7e22ce'  : '#334155',
//             }}
//           >
//             {job.locType}
//           </span>
//           {/* Worker type */}
//           <span
//             className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
//             style={{
//               background: job.workerType === 'skilled' ? '#eef2ff' : '#fff7ed',
//               color:      job.workerType === 'skilled' ? '#4338ca' : '#c2410c',
//             }}
//           >
//             {job.workerType === 'skilled'
//               ? <GraduationCap size={10} />
//               : <HardHat size={10} />}
//             {job.workerType === 'skilled' ? 'Skilled' : 'Trade / Unskilled'}
//           </span>
//         </div>
//       </div>

//       {/* ── Right panel / Grid footer ── */}
//       <div
//         className={`flex gap-3 items-center shrink-0
//           ${isGrid
//             ? 'flex-row justify-between border-t border-gray-100 px-4 py-3'
//             : 'flex-col sm:flex-row sm:flex-col items-start sm:items-end px-4 sm:px-5 py-4 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[160px]'
//           }`}
//       >
//         <div>
//           <div className="text-xs text-gray-400 font-medium mb-0.5">Monthly salary</div>
//           <div className="text-sm font-extrabold text-gray-900">{job.salary}</div>
//         </div>

//         <div className="flex flex-col items-end gap-2">
//           {!isGrid && <StatusBadge status={job.status} />}
//           <button
//             disabled={job.status === 'Applied'}
//             className={`px-5 py-2 text-xs font-bold rounded-xl transition-all ${
//               job.status === 'Applied'
//                 ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
//                 : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-100'
//             }`}
//           >
//             {job.status === 'Applied' ? (
//               <span className="flex items-center gap-1">
//                 <CheckCircle size={12} /> Applied
//               </span>
//             ) : 'Apply Now'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// function StatusBadge({ status }) {
//   return (
//     <span
//       className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"
//       style={{
//         background: status === 'Open' ? '#f0fdf4' : '#eef2ff',
//         color:      status === 'Open' ? '#15803d' : '#4338ca',
//       }}
//     >
//       <span
//         className="w-1.5 h-1.5 rounded-full"
//         style={{ background: status === 'Open' ? '#16a34a' : '#6366f1' }}
//       />
//       {status}
//     </span>
//   );
// }

// // ─── Page ─────────────────────────────────────────────────────────────────────

// export default function JobsPage() {
//   const [search,       setSearch]       = useState('');
//   const [workerType,   setWorkerType]   = useState('all');
//   const [jobType,      setJobType]      = useState('all');
//   const [locationType, setLocationType] = useState('all');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [catFilter,    setCatFilter]    = useState('all');
//   const [view,         setView]         = useState('list');
//   const [showFilters,  setShowFilters]  = useState(true);

//   // Derived stats
//   const totalOpen     = ALL_JOBS.filter(j => j.status === 'Open').length;
//   const totalApplied  = ALL_JOBS.filter(j => j.status === 'Applied').length;
//   const totalSkilled  = ALL_JOBS.filter(j => j.workerType === 'skilled').length;
//   const totalTrade    = ALL_JOBS.filter(j => j.workerType === 'unskilled').length;
//   const skilledPct    = Math.round((totalSkilled / ALL_JOBS.length) * 100);

//   // Filter logic
//   const filtered = useMemo(() => ALL_JOBS.filter(j => {
//     if (search) {
//       const q = search.toLowerCase();
//       if (![j.title, j.company, ...j.skills].some(s => s.toLowerCase().includes(q))) return false;
//     }
//     if (workerType   !== 'all' && j.workerType !== workerType)   return false;
//     if (jobType      !== 'all' && j.type       !== jobType)      return false;
//     if (locationType !== 'all' && j.locType    !== locationType) return false;
//     if (statusFilter !== 'all' && j.status     !== statusFilter) return false;
//     if (catFilter    !== 'all' && j.category   !== catFilter)    return false;
//     return true;
//   }), [search, workerType, jobType, locationType, statusFilter, catFilter]);

//   const hasActive = search || [workerType, jobType, locationType, statusFilter, catFilter].some(f => f !== 'all');

//   const clearAll = () => {
//     setSearch(''); setWorkerType('all'); setJobType('all');
//     setLocationType('all'); setStatusFilter('all'); setCatFilter('all');
//   };

//   const allCategories = [...new Set(ALL_JOBS.map(j => j.category))].sort();

//   return (
//     <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 space-y-5">

//       {/* ── Gradient stats banner ──────────────────────────────────────────── */}
//       <div
//         className="rounded-2xl overflow-hidden p-6 md:p-8 text-white"
//         style={{ background: 'linear-gradient(135deg, #064e3b 0%, #111827 55%, #1e1b4b 100%)' }}
//       >
//         <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
//           {/* Left: headline */}
//           <div>
//             <div className="flex items-center gap-2 mb-1">
//               <Briefcase size={18} style={{ color: '#6ee7b7' }} />
//               <span className="text-emerald-300 text-xs font-bold tracking-widest">OPEN POSITIONS</span>
//             </div>
//             <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
//               Explore {ALL_JOBS.length} Vetted Roles
//             </h2>
//             <p className="text-sm" style={{ color: '#94a3b8' }}>
//               Across Nigeria — skilled professionals and trade workers welcome.
//             </p>
//           </div>

//           {/* Right: stats grid */}
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
//             {[
//               { label: 'Total Jobs',  value: ALL_JOBS.length, icon: <Briefcase size={14} />,   color: '#6ee7b7' },
//               { label: 'Open Now',    value: totalOpen,        icon: <TrendingUp size={14} />,  color: '#a5f3fc' },
//               { label: 'Applied',     value: totalApplied,     icon: <CheckCircle size={14} />, color: '#c4b5fd' },
//               { label: 'Featured',    value: ALL_JOBS.filter(j => j.featured).length, icon: <Star size={14} />, color: '#fde68a' },
//             ].map(s => (
//               <div key={s.label} className="rounded-xl px-4 py-3" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
//                 <div className="flex items-center gap-1.5 mb-1" style={{ color: s.color }}>
//                   {s.icon}
//                   <span className="text-xs font-semibold">{s.label}</span>
//                 </div>
//                 <div className="text-2xl font-extrabold">{s.value}</div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* ── Balance bar: skilled vs trade ─────────────────────────────── */}
//         <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
//           <div className="flex items-center justify-between text-xs font-semibold mb-2">
//             <span className="flex items-center gap-1.5" style={{ color: '#6ee7b7' }}>
//               <GraduationCap size={13} /> Skilled — {totalSkilled} roles ({skilledPct}%)
//             </span>
//             <span className="flex items-center gap-1.5" style={{ color: '#fbbf24' }}>
//               Trade / Unskilled — {totalTrade} roles ({100 - skilledPct}%)
//               <HardHat size={13} />
//             </span>
//           </div>
//           <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.12)' }}>
//             <div className="h-full rounded-full" style={{
//               width: `${skilledPct}%`,
//               background: 'linear-gradient(to right, #10b981, #6366f1)',
//             }} />
//           </div>
//           <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: '#64748b' }}>
//             <span style={{ color: '#6ee7b7' }}>■</span>
//             <span style={{ color: '#94a3b8' }}>Skilled professionals</span>
//             <span style={{ color: '#fbbf24' }}>■</span>
//             <span style={{ color: '#94a3b8' }}>Trade & unskilled workers</span>
//           </div>
//         </div>
//       </div>

//       {/* ── Search + view toggle ───────────────────────────────────────────── */}
//       <div className="flex flex-col sm:flex-row gap-3">
//         <div className="relative flex-1">
//           <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
//           <input
//             type="text"
//             placeholder="Search by title, company or skill…"
//             value={search}
//             onChange={e => setSearch(e.target.value)}
//             className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
//                        focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400
//                        placeholder-gray-400 text-gray-900"
//           />
//           {search && (
//             <button
//               onClick={() => setSearch('')}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               <X size={14} />
//             </button>
//           )}
//         </div>

//         <div className="flex items-center gap-2 shrink-0">
//           {/* Filter toggle */}
//           <button
//             onClick={() => setShowFilters(f => !f)}
//             className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold
//               border transition-all ${showFilters
//                 ? 'bg-indigo-600 text-white border-indigo-600'
//                 : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
//           >
//             <SlidersHorizontal size={14} /> Filters
//             {hasActive && (
//               <span className={`w-4 h-4 rounded-full text-center leading-4 text-xs font-bold
//                 ${showFilters ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'}`}>
//                 !
//               </span>
//             )}
//           </button>

//           {/* View toggle */}
//           <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
//             {[['list', <LayoutList size={15} />], ['grid', <LayoutGrid size={15} />]].map(([v, icon]) => (
//               <button
//                 key={v}
//                 onClick={() => setView(v)}
//                 className={`px-3 py-2.5 transition-colors ${
//                   view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'
//                 }`}
//               >
//                 {icon}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* ── Filter panel ──────────────────────────────────────────────────── */}
//       {showFilters && (
//         <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 space-y-3.5">
//           <FilterRow
//             label="Worker type"
//             value={workerType}
//             onChange={setWorkerType}
//             options={[
//               { value: 'all',       label: 'All Workers'   },
//               { value: 'skilled',   label: '🎓 Skilled'    },
//               { value: 'unskilled', label: '🪖 Trade / Unskilled' },
//             ]}
//             accent={false}
//           />
//           <div className="h-px bg-gray-100" />
//           <FilterRow
//             label="Job type"
//             value={jobType}
//             onChange={setJobType}
//             options={[
//               { value: 'all',       label: 'All Types'  },
//               { value: 'Full-time', label: 'Full-time'  },
//               { value: 'Part-time', label: 'Part-time'  },
//               { value: 'Contract',  label: 'Contract'   },
//             ]}
//             accent
//           />
//           <div className="h-px bg-gray-100" />
//           <FilterRow
//             label="Location"
//             value={locationType}
//             onChange={setLocationType}
//             options={[
//               { value: 'all',      label: 'Anywhere' },
//               { value: 'Remote',   label: 'Remote'   },
//               { value: 'Hybrid',   label: 'Hybrid'   },
//               { value: 'On-site',  label: 'On-site'  },
//             ]}
//             accent
//           />
//           <div className="h-px bg-gray-100" />
//           <FilterRow
//             label="Status"
//             value={statusFilter}
//             onChange={setStatusFilter}
//             options={[
//               { value: 'all',     label: 'All'      },
//               { value: 'Open',    label: '🟢 Open'   },
//               { value: 'Applied', label: '🔵 Applied' },
//             ]}
//             accent={false}
//           />
//           <div className="h-px bg-gray-100" />
//           {/* Category multi-select pills */}
//           <div className="flex items-start gap-2 flex-wrap">
//             <span className="text-xs font-semibold text-gray-400 mt-1 min-w-fit">Category</span>
//             {['all', ...allCategories].map(c => {
//               const cfg = c === 'all' ? null : CAT[c];
//               const active = catFilter === c;
//               return (
//                 <button
//                   key={c}
//                   onClick={() => setCatFilter(c)}
//                   className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
//                     active ? 'text-white shadow-sm' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
//                   }`}
//                   style={active && cfg ? { background: cfg.border, borderColor: cfg.border } :
//                          active ? { background: '#111827', borderColor: '#111827' } : {}}
//                 >
//                   {c === 'all' ? 'All Categories' : c}
//                 </button>
//               );
//             })}
//           </div>
//         </div>
//       )}

//       {/* ── Results bar ───────────────────────────────────────────────────── */}
//       <div className="flex items-center justify-between gap-3">
//         <div className="text-sm text-gray-500">
//           <span className="font-bold text-gray-900">{filtered.length}</span>{' '}
//           {filtered.length === 1 ? 'position' : 'positions'} found
//           {hasActive && (
//             <span className="ml-1 text-gray-400">
//               (of {ALL_JOBS.length} total)
//             </span>
//           )}
//         </div>
//         {hasActive && (
//           <button
//             onClick={clearAll}
//             className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600
//                        hover:text-indigo-800 transition-colors"
//           >
//             <X size={13} /> Clear all filters
//           </button>
//         )}
//       </div>

//       {/* ── Job cards ─────────────────────────────────────────────────────── */}
//       {filtered.length === 0 ? (
//         <div className="text-center py-20 text-gray-400">
//           <Briefcase size={40} className="mx-auto mb-3 opacity-30" />
//           <p className="text-base font-semibold text-gray-500">No positions match your filters</p>
//           <p className="text-sm mt-1">Try adjusting your search or clearing some filters.</p>
//           <button
//             onClick={clearAll}
//             className="mt-4 px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700"
//           >
//             Clear filters
//           </button>
//         </div>
//       ) : (
//         <div className={view === 'grid'
//           ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4'
//           : 'flex flex-col gap-3'
//         }>
//           {filtered.map(job => (
//             <JobCard key={job.id} job={job} view={view} />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }
