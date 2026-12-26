import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2, MapPin, Search, X, Clock,
  LayoutList, LayoutGrid, ExternalLink,
  Briefcase, SlidersHorizontal, Globe,
  RefreshCcw, ChevronLeft, ChevronRight,
  AlertCircle, Wifi, Star
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { handleGoogleLogin } from '../utils/AuthenticationUtilities';
import Navbar from './Navbar';
import Footer from './Footer';

import { trackJobView } from "../api/analytics";

// ─── API ──────────────────────────────────────────────────────────────────────

const API_ENDPOINTS = {
  jobs: "https://job.signup.com.ng/api/v1/jobs",
  // jobs: "https://hr-backend-yrwl.onrender.com/api/v1/jobs",
  // jobs: "https://hr-backend-yrwl.onrender.com/api/v1/jobs",
  // jobs: "http://localhost:5000/api/v1/jobs/",
};
// const API_BASE = 'https://hr-backend-yrwl.onrender.com/api/v1/jobs/';
// const API_BASE = 'https://www.arbeitnow.com/api/job-board-api';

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

function JobCard({ job, view }) {
  const navigate = useNavigate();
  const category = deriveCategory(job.title, job.tags);
  const cfg = CAT[category] ?? CAT.Other;
  const jobType = normalizeJobType(job.job_types);
  const preview = stripHtml(job.description).slice(0, 180);
  const posted = formatPosted(job.createdAt);
  const isGrid = view === 'grid';

  const handleApply = () => {
    let sessionId = localStorage.getItem("hr_session_id");
    if (!sessionId) {
      sessionId = `anon_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`;
      localStorage.setItem("hr_session_id", sessionId);
    }
    trackJobView(job.id, sessionId).catch(() => { });
    navigate("/demo-login");
  };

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
          <span className="capitalize">
            {job.source}
          </span>
        </div>
        <button className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer"
          onClick={handleApply}> Apply Now </button>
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

  const goToSignIn = () => {
    navigate('/login', { state: { redirectTo: '/jobs' } });
  };

  // ── Fetch ──────────────────────────────────────────────────────────────────

  // const fetchJobs = async (p = 1) => {
  //   setLoading(true);
  //   setError(null);
  //   try {
  //     // const res = await fetch(`${API_BASE}?page=${p}`);

  //     const res = await fetch(`${API_BASE}?page=${p}`, {
  //       headers: {
  //         Accept: "application/json",
  //       },
  //     }); if (!res.ok) throw new Error(`HTTP ${res.status}`);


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
  //   setLoading(true);
  //   setError(null);

  //   try {
  //     console.log(API_ENDPOINTS.jobs)
  //     const response = await fetch(
  //       `${API_ENDPOINTS.jobs}/all/?page=${p}`,
  //       {
  //         headers: {
  //           Accept: "application/json",
  //         },
  //       }
  //     );


  //     if (!response.ok) {
  //       throw new Error("Failed to fetch jobs.");
  //     }

  //     const data = await response.json();
  //     console.log(response);
  //     console.log(data);

  //     setJobs(data.jobs ?? []);

  //     setAccess(data.access ?? null);

  //     // setMeta({
  //     //   current_page: p,
  //     //   total: data.jobs?.length ?? 0,
  //     //   last_page: 1, // until backend returns pagination metadata
  //     // });

  //     setMeta(data.pagination ?? null);


  //   } catch (err) {

  //     console.error(err);

  //     setError("Could not load jobs. Please try again.");

  //   } finally {

  //     setLoading(false);

  //   }
  // };

  const fetchJobs = async (p = 1) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_ENDPOINTS.jobs}/all?page=${p}`, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      setJobs(data.results ?? []);

      // Map backend pagination names to what the UI expects
      const pg = data.pagination;
      setMeta(
        pg
          ? { current_page: pg.page, total: pg.totalResults, last_page: pg.totalPages }
          : null
      );
    } catch (err) {
      console.error(err);
      setError("Could not load jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  //   useEffect(() => { fetchJobs(page); }, [page]);

  useEffect(() => {
    fetchJobs(page);
  }, [page]);

  // The prod error the code below was causing: To be investigated + fixed later
  /**
   Uncaught ReferenceError: jobId is not defined
       at fs (index-Ba3RTiQc.js:33:2275)
       at So (index-Ba3RTiQc.js:8:47532)
       at hc (index-Ba3RTiQc.js:8:70025)
       at Mc (index-Ba3RTiQc.js:8:80297)
       at Mu (index-Ba3RTiQc.js:8:115669)
       at ku (index-Ba3RTiQc.js:8:114750)
       at Ou (index-Ba3RTiQc.js:8:114588)
       at gu (index-Ba3RTiQc.js:8:111453)
       at cd (index-Ba3RTiQc.js:8:122982)
       at MessagePort.ee (index-Ba3RTiQc.js:1:10253)
   * 
   */
  //   // UseEffect for tracking jobs users view when they are not yet authenticated
  //   // THis is pretty much a future management requirement.
  //   useEffect(() => {
  //   if (!jobId) return;

  //   // Retrieve or generate a lightweight session ID for anonymous viewers
  //   let sessionId = localStorage.getItem("hr_session_id");
  //   if (!sessionId) {
  //     sessionId = `anon_${Math.random().toString(36).substring(2, 11)}_${Date.now()}`;
  //     localStorage.setItem("hr_session_id", sessionId);
  //   }

  //   // Fire and forget view tracking call
  //   trackJobView(jobId, sessionId).catch(() => {
  //     // Non-blocking catch to ensure viewing is unaffected by tracking errors
  //   });
  // }, [jobId]);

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
    // if (jobType !== 'all' && normalizeJobType(j.job_types) !== jobType) return false;
    if (catFilter !== 'all' && deriveCategory(j.title, j.tags) !== catFilter) return false;
    return true;
  }), [jobs, search, locationType, jobType, catFilter]);

  const FREE_JOB_LIMIT = 20;

  const displayedJobs = filtered.slice(0, FREE_JOB_LIMIT);
  const hasMoreJobs = filtered.length > FREE_JOB_LIMIT;

  const hasActive = search || locationType !== 'all' || jobType !== 'all' || catFilter !== 'all';
  const clearAll = () => { setSearch(''); setJobType('all'); setLocationType('all'); setCatFilter('all'); };

  // ── Render ────────────────────────────────────────────────────────────────

  return (

    <React.Fragment>
      <Navbar />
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
                  LIVE · SINGUP.COM.NG JOB BOARD
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
                {meta?.total
                  ? `${meta.total.toLocaleString()} Positions Available`
                  : 'Live Job Listings'}
              </h2>
              <p className="text-sm" style={{ color: '#94a3b8' }}>
                English-language roles worldwide · page {page}{meta?.last_page ? ` of ${meta.last_page}` : ''} · Where f/m/d = female/male/diverse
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
                {'+'}{filtered.length === 1 ? 'position' : 'positions'}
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
            <JobCard key={job.slug} job={job} view={view} />
          ))} */}

            {/* {displayedJobs.map(job => (
            <JobCard
              key={job.slug}
              job={job}
              view={view}
            />
          ))} */}
            {
              displayedJobs.map(job => (
                <JobCard
                  key={`${job.source}-${job.id}`}
                  job={job}
                  view={view}
                />
                // console.log(displayedJobs[0]);
              ))}
          </div>
        )}

        {!error && !loading && filtered.length > 0 && (
          hasMoreJobs ? (
            <React.Fragment>

              <div className="text-center py-8">
                <h1>Over 200+ more jobs exist</h1>
                <p className="text-gray-500 mb-4">
                  Sign in today to browse all available jobs.
                </p>

                <button
                  onClick={() => navigate("/demo-login")}
                  className="bg-green-800 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 mr-5 cursor-pointer"
                >
                  Sign in
                </button>

                <button
                  onClick={handleGoogleLogin}
                  className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  Sign in with Google
                </button>
              </div>
            </React.Fragment>
          ) : (
            <Pagination
              meta={meta}
              page={page}
              onPageChange={handlePageChange}
              loading={loading}
            />
          )
        )}

        <div className="mt-8 flex flex-col items-center gap-2 rounded-xl border border-dashed
                                 border-blue-200 bg-blue-50/60 px-6 py-8 text-center">
          {/* <p className="text-sm text-slate-600">
            +{remaining} more template{remaining === 1 ? '' : 's'} waiting for you...
          </p> */}
          <p className="text-sm text-slate-600">
            +200 more jobs waiting for you...
          </p>
          <button
            type="button"
            onClick={goToSignIn}
            className="mt-1 rounded-full bg-[#00A86B] px-6 py-2.5 text-sm font-semibold
                                   text-white shadow-sm transition-colors hover:bg-green-700
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500
                                   focus-visible:ring-offset-2 cursor-pointer"
          >
            Sign in to see all jobs
          </button>
        </div>

        {/* <button
          type="button"
          onClick={goToSignIn}
          className="mt-1 rounded-full bg-[#00A86B] px-6 py-2.5 text-sm font-semibold
                                   text-white shadow-sm transition-colors hover:bg-green-700
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500
                                   focus-visible:ring-offset-2 cursor-pointer"
        >
          Sign in to see all Jobs
        </button> */}
        {/* No pagination for guest users */}
        {/* {!error && !loading && filtered.length > 0 && (
        <Pagination
          meta={meta}
          page={page}
          onPageChange={handlePageChange}
          loading={loading}
        />
      )} */}

      </div>

      <Footer />
    </React.Fragment>
  );
}
