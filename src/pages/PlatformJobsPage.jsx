import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2, MapPin, Search, X, Clock, LayoutList, LayoutGrid,
  Briefcase, SlidersHorizontal, RefreshCcw, AlertCircle, Heart,
  CheckCircle2, Loader2, ChevronLeft, ChevronRight, Wifi
} from 'lucide-react';
import { getPlatformJobs, applyToJob } from '../api/applications';
import { saveJob, unsaveJob } from '../api/wishlist';
import { getCVs } from '../api/cvs';
import AuthenticatedFooter from '../components/AuthenticatedFooter';

// ─── Category config — mirrors JobsPage.jsx ──────────────────────────────────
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

const STATUS_CFG = {
  applied: { label: 'Applied', bg: '#eff6ff', text: '#1e40af' },
  under_review: { label: 'Under review', bg: '#fffbeb', text: '#92400e' },
  shortlisted: { label: 'Shortlisted', bg: '#faf5ff', text: '#6b21a8' },
  invited: { label: 'Invited', bg: '#f0fdf4', text: '#15803d' },
  rejected: { label: 'Not selected', bg: '#f9fafb', text: '#6b7280' },
  withdrawn: { label: 'Withdrawn', bg: '#f9fafb', text: '#6b7280' },
};

function deriveCategory(title = '', tags = []) {
  const t = [title, ...tags].join(' ').toLowerCase();
  if (/\bdesign\b|figma|ui\/ux|\bux\b/i.test(t)) return 'Design';
  if (/\bdata\b|analytics|machine learning|\bml\b|\bai\b|data scientist/i.test(t)) return 'Data';
  if (/product manager|scrum master|project manager/i.test(t)) return 'Management';
  if (/security|cyber|penetration|soc analyst/i.test(t)) return 'Security';
  if (/devops|sre|cloud|aws|azure|gcp|kubernetes|terraform/i.test(t)) return 'DevOps';
  if (/\bsales\b|business development/i.test(t)) return 'Sales';
  if (/marketing|seo|growth|content|social media/i.test(t)) return 'Marketing';
  if (/\bhr\b|human resources|recruitment|talent acquisition/i.test(t)) return 'HR';
  if (/finance|accounting|\btax\b|audit/i.test(t)) return 'Finance';
  if (/engineer|developer|programmer|backend|frontend|fullstack|react|node|python|java(?!script)/i.test(t)) return 'Engineering';
  return 'Other';
}

function formatPosted(createdAt) {
  if (!createdAt) return null;
  const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function formatSalary(min, max) {
  if (!min && !max) return null;
  const fmt = (n) => `₦${(n / 1000).toFixed(0)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return fmt(min || max);
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse" style={{ borderLeft: '4px solid #e5e7eb' }}>
      <div className="p-4 md:p-5 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 space-y-3">
          <div className="h-5 w-20 bg-gray-200 rounded-full" />
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-100 rounded w-1/2" />
        </div>
        <div className="sm:w-36 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
          <div className="h-8 w-28 bg-gray-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── CV picker modal (shown only if no default CV / apply needs a choice) ────

function CvPickerModal({ cvs, onSelect, onClose, submitting }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-zinc-950">Choose a CV to apply with</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          You don't have a default CV set. Pick one to attach to this application.
        </p>

        <div className="mt-5 space-y-2 max-h-64 overflow-y-auto">
          {cvs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              You don't have any CVs yet — create one first.
            </p>
          ) : (
            cvs.map((cv) => (
              <button
                key={cv._id}
                disabled={submitting}
                onClick={() => onSelect(cv._id)}
                className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all disabled:opacity-50"
              >
                <p className="text-sm font-semibold text-zinc-900">{cv.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{cv.personalInfo?.fullName}</p>
              </button>
            ))
          )}
        </div>

        <button
          onClick={onClose}
          disabled={submitting}
          className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ─── Job card ─────────────────────────────────────────────────────────────────

function PlatformJobCard({ job, view, onApply, onToggleSave, applyingId }) {
  const category = deriveCategory(job.title, job.tags);
  const cfg = CAT[category] ?? CAT.Other;
  const salary = formatSalary(job.minSalary, job.maxSalary);
  const posted = formatPosted(job.createdAt);
  const isGrid = view === 'grid';
  const isApplying = applyingId === job._id;
  const status = job.applicationStatus;
  const statusCfg = status ? STATUS_CFG[status] : null;

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-100 overflow-hidden
        hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
        ${isGrid ? 'flex flex-col' : 'flex flex-col sm:flex-row sm:items-stretch'}`}
      style={{ borderLeft: `4px solid ${cfg.border}` }}
    >
      <div className={`flex-1 min-w-0 p-4 md:p-5 ${!isGrid ? 'sm:pr-4' : ''}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: cfg.bg, color: cfg.text }}>
              {category}
            </span>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium capitalize">
              {job.employmentType?.replace('-', ' ')}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
              style={{
                background: job.workplaceType === 'remote' ? '#f0fdf4' : '#f8fafc',
                color: job.workplaceType === 'remote' ? '#15803d' : '#334155',
              }}
            >
              {job.workplaceType === 'remote' && <Wifi size={10} />}
              <span className="capitalize">{job.workplaceType}</span>
            </span>
          </div>

          {/* Wishlist heart */}
          <button
            onClick={() => onToggleSave(job)}
            className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            title={job.isSaved ? 'Remove from wishlist' : 'Save job'}
          >
            <Heart
              size={17}
              className={job.isSaved ? 'text-emerald-600' : 'text-gray-300'}
              fill={job.isSaved ? '#059669' : 'none'}
            />
          </button>
        </div>

        <h3 className="font-bold text-base text-zinc-900 leading-snug mb-1.5 line-clamp-2">
          {job.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium mb-3">
          <span className="flex items-center gap-1 min-w-0">
            <Building2 size={12} className="shrink-0" />
            <span className="truncate">{job.company_name}</span>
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

        {!isGrid && job.description && (
          <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-3">
            {job.description}
          </p>
        )}

        {job.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {job.tags.slice(0, 5).map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: '#f0fdf4', color: '#15803d' }}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={`flex shrink-0 items-center gap-3
          ${isGrid
            ? 'flex-row justify-between border-t border-gray-100 px-4 py-3'
            : 'flex-row sm:flex-col sm:items-end sm:justify-center px-4 sm:px-5 py-3 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[160px]'
          }`}
      >
        {salary && <div className="text-xs font-bold text-gray-900 sm:mb-1">{salary}<span className="font-normal text-gray-400">/mo</span></div>}

        {statusCfg ? (
          <span
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
            style={{ background: statusCfg.bg, color: statusCfg.text }}
          >
            <CheckCircle2 size={12} />
            {statusCfg.label}
          </span>
        ) : (
          <button
            onClick={() => onApply(job)}
            disabled={isApplying}
            className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700
                       text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap disabled:opacity-60"
          >
            {isApplying ? <Loader2 size={13} className="animate-spin" /> : null}
            {isApplying ? 'Applying…' : '1-Click Apply'}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function PlatformJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  const [search, setSearch] = useState('');
  const [workplaceFilter, setWorkplaceFilter] = useState('all');
  const [employmentFilter, setEmploymentFilter] = useState('all');
  const [view, setView] = useState('list');
  const [showFilters, setShowFilters] = useState(true);

  const [applyingId, setApplyingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [cvPickerJob, setCvPickerJob] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [cvPickerLoading, setCvPickerLoading] = useState(false);

  const isLoggedIn = !!localStorage.getItem('authToken');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchJobs = async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      const json = await getPlatformJobs(p, 20);
      setJobs(json.data ?? []);
      setMeta(json.pagination ?? null);
    } catch (err) {
      setError(err.message || 'Could not load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(page); }, [page]);

  const runApply = async (jobId, cvId) => {
    setApplyingId(jobId);
    try {
      await applyToJob(jobId, cvId);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, applicationStatus: 'applied' } : j)));
      showToast('Application submitted!');
    } catch (err) {
      if (err.message?.toLowerCase().includes('default cv')) {
        // handled by caller opening the CV picker
        throw err;
      }
      showToast(err.message || 'Unable to apply. Please try again.', 'error');
    } finally {
      setApplyingId(null);
    }
  };

  const handleApply = async (job) => {
    if (!isLoggedIn) {
      showToast('Please sign in to apply.', 'error');
      return;
    }
    try {
      await runApply(job._id);
    } catch (err) {
      // no default CV — open picker
      setCvPickerLoading(true);
      setCvPickerJob(job);
      try {
        const res = await getCVs();
        setCvs(res.data ?? []);
      } catch {
        showToast('Unable to load your CVs.', 'error');
        setCvPickerJob(null);
      } finally {
        setCvPickerLoading(false);
      }
    }
  };

  const handleCvSelected = async (cvId) => {
    const job = cvPickerJob;
    setApplyingId(job._id);
    try {
      await applyToJob(job._id, cvId);
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, applicationStatus: 'applied' } : j)));
      showToast('Application submitted!');
    } catch (err) {
      showToast(err.message || 'Unable to apply. Please try again.', 'error');
    } finally {
      setApplyingId(null);
      setCvPickerJob(null);
    }
  };

  const handleToggleSave = async (job) => {
    if (!isLoggedIn) {
      showToast('Please sign in to save jobs.', 'error');
      return;
    }
    const wasSaved = job.isSaved;
    // optimistic update
    setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: !wasSaved } : j)));
    try {
      if (wasSaved) {
        await unsaveJob(job._id);
      } else {
        await saveJob(job._id);
      }
    } catch (err) {
      // revert on failure
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: wasSaved } : j)));
      showToast(err.message || 'Unable to update wishlist.', 'error');
    }
  };

  const filtered = useMemo(() => jobs.filter((j) => {
    if (search) {
      const q = search.toLowerCase();
      const hay = [j.title, j.company_name, ...(j.tags ?? [])].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (workplaceFilter !== 'all' && j.workplaceType !== workplaceFilter) return false;
    if (employmentFilter !== 'all' && j.employmentType !== employmentFilter) return false;
    return true;
  }), [jobs, search, workplaceFilter, employmentFilter]);

  const hasActive = search || workplaceFilter !== 'all' || employmentFilter !== 'all';
  const clearAll = () => { setSearch(''); setWorkplaceFilter('all'); setEmploymentFilter('all'); };

  return (
    <React.Fragment>
      <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 space-y-5">

        {/* Header banner */}
        <div
          className="rounded-2xl overflow-hidden p-6 md:p-8 text-white"
          style={{ background: 'linear-gradient(135deg, #064e3b 0%, #111827 60%, #0f172a 100%)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{ background: 'rgba(110,231,183,0.15)', color: '#6ee7b7', border: '1px solid rgba(110,231,183,0.25)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  HRNEXUS · EMPLOYER-POSTED ROLES
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
                {meta?.total ? `${meta.total.toLocaleString()} Roles on HRNexus` : 'Platform Jobs'}
              </h2>
              <p className="text-sm" style={{ color: '#94a3b8' }}>
                Apply in one click and track your applications right here.
              </p>
            </div>
          </div>
        </div>

        {/* Search + controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by title, company or tag…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
                       focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400
                       placeholder-gray-400 text-gray-900"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => fetchJobs(page)}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-all disabled:opacity-50"
            >
              <RefreshCcw size={15} className={loading ? 'animate-spin' : ''} />
            </button>

            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
            </button>

            <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
              {[['list', <LayoutList size={15} />], ['grid', <LayoutGrid size={15} />]].map(([v, icon]) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-2.5 transition-colors ${view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 space-y-3.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-gray-400 min-w-fit">Workplace</span>
              {[['all', 'Anywhere'], ['remote', 'Remote'], ['hybrid', 'Hybrid'], ['on-site', 'On-site']].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setWorkplaceFilter(v)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                    workplaceFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="h-px bg-gray-100" />
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-gray-400 min-w-fit">Employment</span>
              {[['all', 'All Types'], ['full-time', 'Full-time'], ['part-time', 'Part-time'], ['contract', 'Contract'], ['internship', 'Internship']].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setEmploymentFilter(v)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                    employmentFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results count */}
        <div className="flex items-center justify-between gap-3 min-h-[24px]">
          <p className="text-sm text-gray-500">
            {loading ? (
              <span className="inline-block h-4 w-40 bg-gray-200 rounded animate-pulse" />
            ) : (
              <>
                <span className="font-bold text-gray-900">{filtered.length}</span>{' '}
                {filtered.length === 1 ? 'role' : 'roles'}
                {hasActive && <span className="text-gray-400"> of {jobs.length} on this page</span>}
              </>
            )}
          </p>
          {hasActive && !loading && (
            <button onClick={clearAll} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-800">
              <X size={13} /> Clear filters
            </button>
          )}
        </div>

        {/* Content */}
        {error ? (
          <div className="flex flex-col items-center py-20 text-center">
            <AlertCircle size={44} className="text-red-400 mb-3 opacity-60" />
            <p className="text-base font-semibold text-gray-700 mb-1">Couldn't load jobs</p>
            <p className="text-sm text-gray-400 mb-5 max-w-sm">{error}</p>
            <button onClick={() => fetchJobs(page)} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Briefcase size={44} className="mx-auto mb-3 text-gray-300" />
            <p className="text-base font-semibold text-gray-500 mb-1">No roles match your filters</p>
            <p className="text-sm text-gray-400">Try different keywords or clear some filters.</p>
          </div>
        ) : (
          <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
            {filtered.map((job) => (
              <PlatformJobCard
                key={job._id}
                job={job}
                view={view}
                onApply={handleApply}
                onToggleSave={handleToggleSave}
                applyingId={applyingId}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!error && !loading && meta && meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2 pb-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="text-xs text-gray-500 font-medium px-2">Page {page} of {meta.last_page}</span>
            <button
              onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
              disabled={page >= meta.last_page}
              className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* CV picker modal */}
      {cvPickerJob && (
        <CvPickerModal
          cvs={cvs}
          submitting={cvPickerLoading || applyingId === cvPickerJob._id}
          onSelect={handleCvSelected}
          onClose={() => setCvPickerJob(null)}
        />
      )}

      <AuthenticatedFooter />
    </React.Fragment>
  );
}