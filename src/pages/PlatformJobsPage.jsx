import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2, MapPin, Search, X, Clock, LayoutList, LayoutGrid,
  Briefcase, SlidersHorizontal, RefreshCcw, AlertCircle, Heart,
  CheckCircle2, Loader2, ChevronLeft, ChevronRight, Wifi,
  Lock, Sparkles, ShieldCheck, Zap, Check, ArrowRight,
} from 'lucide-react';
import { getPlatformJobs, applyToJob, getRecommendedJobs, applyToJobsBatch } from '../api/applications';
import { saveJob, unsaveJob } from '../api/wishlist';
import { getCVs } from '../api/cvs';
import AuthenticatedFooter from '../components/AuthenticatedFooter';
import { getMySubscription } from '../api/subscriptions';

// Change this to your real pricing route.
const UPGRADE_PATH = '/pricing';

// How often to drop an inline upgrade card between jobs (free users only).
const INLINE_UPSELL_EVERY = 6;

// ─── Config ──────────────────────────────────────────────────────────────────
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

const PREMIUM_PERKS = [
  'See employer names and exact locations',
  '1-click apply to every verified role',
  'Bulk-apply to matching jobs in one go',
  'Advanced filters and job requests',
];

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

// ─── Skeleton ────────────────────────────────────────────────────────────────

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

// ─── Upgrade UI (the selling part) ───────────────────────────────────────────

/** Top-of-page hero banner. Only for logged-in free users. */
function UpgradeBanner({ totalJobs, onUpgrade }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 md:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
            <Sparkles size={12} /> YOU'RE ON THE FREE PLAN
          </span>
          <h3 className="mt-3 text-lg font-extrabold text-zinc-950 md:text-xl">
            {totalJobs
              ? `Reveal who's hiring behind ${totalJobs.toLocaleString()} verified roles`
              : "Reveal who's hiring behind every verified role"}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
            Free accounts can browse every role, but employer names and locations stay hidden.
            Upgrade to see the full picture and apply instantly.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-stretch xl:flex-row xl:items-center">
          <ul className="space-y-1.5">
            {PREMIUM_PERKS.slice(0, 3).map((perk) => (
              <li key={perk} className="flex items-center gap-2 text-xs font-medium text-gray-700">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <Check size={10} strokeWidth={3} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
          <button
            onClick={onUpgrade}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <Zap size={15} /> Upgrade now <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Slim card dropped between jobs in the list. */
function InlineUpsell({ onUpgrade }) {
  return (
    <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/60 p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Lock size={16} />
        </div>
        <div>
          <p className="text-sm font-bold text-zinc-900">Tired of "Verified employer"?</p>
          <p className="text-xs text-gray-600">Unlock company names, locations and 1-click apply.</p>
        </div>
      </div>
      <button
        onClick={onUpgrade}
        className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-zinc-700"
      >
        See plans
      </button>
    </div>
  );
}

/** Opens when a free user tries to apply. Explains the value instead of a red error toast. */
function UpgradeModal({ job, onClose, onUpgrade }) {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 px-3 pb-3 backdrop-blur-sm sm:items-center sm:pb-0"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-emerald-700 to-zinc-900 p-6 text-white">
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <Sparkles size={22} />
          </div>
          <h2 className="mt-4 text-xl font-extrabold">Unlock 1-click apply</h2>
          <p className="mt-1 text-sm text-emerald-100">
            {job?.title
              ? `Ready to apply for "${job.title}"? Upgrade and send your CV in one click.`
              : 'Upgrade to apply to every verified role in one click.'}
          </p>
        </div>

        <div className="p-6">
          <ul className="space-y-3">
            {PREMIUM_PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-sm text-gray-700">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check size={11} strokeWidth={3} />
                </span>
                {perk}
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-col gap-2">
            <button
              onClick={onUpgrade}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              View plans <ArrowRight size={15} />
            </button>
            <button
              onClick={onClose}
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-500 transition hover:bg-gray-50"
            >
              Maybe later
            </button>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
            <ShieldCheck size={12} /> Every role is reviewed and verified by HRNexus
          </p>
        </div>
      </div>
    </div>
  );
}

/** Fake, blurred text. We NEVER blur the real value: the server already hides it. */
function BlurredText({ width = 'w-24' }) {
  return (
    <span aria-hidden="true" className={`inline-block h-3 ${width} select-none rounded bg-gray-300/80 blur-[3px]`} />
  );
}

// ─── CV picker modal ─────────────────────────────────────────────────────────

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

// ─── Recommendations modal (bulk apply) ──────────────────────────────────────

function JobRecommendationsModal({
  jobs, selectedIds, onToggle, onSelectAll, onSubmit, onSkip, submitting, results, completed,
}) {
  const selectedCount = selectedIds.length;

  const resultStyles = {
    submitted: 'bg-emerald-50 text-emerald-700',
    already_applied: 'bg-amber-50 text-amber-700',
    failed: 'bg-red-50 text-red-700',
  };

  const resultLabels = {
    submitted: 'Application submitted',
    already_applied: 'Already applied',
    failed: 'Could not apply',
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-3 py-5 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <Briefcase size={13} />
                PERSONALIZED FOR YOU
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-zinc-950">
                {completed ? 'Application results' : 'More jobs worth exploring'}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
                {completed
                  ? 'Here is the outcome for each selected job.'
                  : 'Based on your CV, these jobs may be a good fit. Select the ones you want to apply for.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onSkip}
              disabled={submitting}
              aria-label="Close recommendations"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            >
              <X size={19} />
            </button>
          </div>

          {!completed && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-gray-500">
                {selectedCount} of {jobs.length} selected
              </p>
              <button
                type="button"
                onClick={onSelectAll}
                disabled={submitting || jobs.length === 0}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
              >
                {selectedCount === jobs.length ? 'Clear selection' : 'Select all'}
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
          {completed && results ? (
            <>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Submitted', count: results.summary?.submitted ?? 0, style: 'bg-emerald-50 text-emerald-700' },
                  { label: 'Already applied', count: results.summary?.alreadyApplied ?? 0, style: 'bg-amber-50 text-amber-700' },
                  { label: 'Failed', count: results.summary?.failed ?? 0, style: 'bg-red-50 text-red-700' },
                ].map((item) => (
                  <div key={item.label} className={`rounded-xl p-3 ${item.style}`}>
                    <p className="text-xl font-extrabold">{item.count}</p>
                    <p className="mt-0.5 text-[11px] font-semibold">{item.label}</p>
                  </div>
                ))}
              </div>

              {results.data?.map((result) => {
                const job = jobs.find((item) => item._id === result.jobId);
                return (
                  <div key={result.jobId} className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-4">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-bold text-zinc-900">{job?.title || 'Job application'}</p>
                      {job?.company_name && <p className="mt-1 text-xs text-gray-500">{job.company_name}</p>}
                      <p className="mt-2 text-xs leading-relaxed text-gray-500">{result.message}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${resultStyles[result.status] || 'bg-gray-100 text-gray-600'}`}>
                      {resultLabels[result.status] || result.status}
                    </span>
                  </div>
                );
              })}
            </>
          ) : (
            jobs.map((job) => {
              const selected = selectedIds.includes(job._id);
              const salary = formatSalary(job.minSalary, job.maxSalary);

              return (
                <label
                  key={job._id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${selected
                    ? 'border-emerald-500 bg-emerald-50/50'
                    : 'border-gray-200 hover:border-emerald-300'}`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggle(job._id)}
                    disabled={submitting}
                    className="mt-1 h-4 w-4 accent-emerald-600"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold leading-snug text-zinc-900">{job.title}</p>
                      {Number.isFinite(job.matchScore) && (
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
                          {job.matchScore} match points
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      {job.company_name}
                      {job.location ? ` · ${job.location}` : ''}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {job.workplaceType && (
                        <span className="rounded-md bg-gray-100 px-2 py-1 capitalize text-gray-600">{job.workplaceType}</span>
                      )}
                      {job.employmentType && (
                        <span className="rounded-md bg-gray-100 px-2 py-1 capitalize text-gray-600">
                          {job.employmentType.replaceAll('-', ' ')}
                        </span>
                      )}
                      {salary && <span className="font-semibold text-gray-700">{salary}/mo</span>}
                    </div>

                    {job.matchedSkills?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.matchedSkills.map((skill) => (
                          <span key={skill} className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-100">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </label>
              );
            })
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-4 sm:flex-row sm:justify-end sm:p-5">
          <button
            type="button"
            onClick={onSkip}
            disabled={submitting}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            {completed ? 'Close' : 'No thanks'}
          </button>

          {!completed && (
            <button
              type="button"
              onClick={onSubmit}
              disabled={submitting || selectedCount === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {submitting ? 'Submitting applications…' : `Apply to ${selectedCount} selected`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Job card ────────────────────────────────────────────────────────────────

function PlatformJobCard({
  job, view, onApply, onToggleSave, onUpgrade, applyingId,
  canApply, canViewFullJobInfo, subscriptionLoading,
}) {
  const category = deriveCategory(job.title, job.tags);
  const cfg = CAT[category] ?? CAT.Other;
  const salary = formatSalary(job.minSalary, job.maxSalary);
  const posted = formatPosted(job.createdAt);
  const isGrid = view === 'grid';
  const isApplying = applyingId === job._id;
  const status = job.applicationStatus;
  const statusCfg = status ? STATUS_CFG[status] : null;

  // Locked = user is loaded AND not allowed to see employer details.
  const locked = !subscriptionLoading && !canViewFullJobInfo;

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
            {job.employmentType && (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium capitalize">
                {job.employmentType.replace('-', ' ')}
              </span>
            )}
            {job.workplaceType && (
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
            )}
            {job.employerVerified && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck size={11} /> Verified
              </span>
            )}
          </div>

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

        <h3 className="font-bold text-base text-zinc-900 leading-snug mb-1.5 line-clamp-2">{job.title}</h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 font-medium mb-3">
          {locked ? (
            <button
              type="button"
              onClick={onUpgrade}
              className="group inline-flex items-center gap-2 rounded-lg bg-gray-50 px-2.5 py-1.5 ring-1 ring-gray-200 transition hover:bg-emerald-50 hover:ring-emerald-300"
              title="Upgrade to see employer and location"
            >
              <Lock size={12} className="shrink-0 text-gray-400 group-hover:text-emerald-600" />
              <BlurredText width="w-20" />
              <span className="text-gray-300">·</span>
              <BlurredText width="w-14" />
              <span className="font-bold text-emerald-700">Unlock</span>
            </button>
          ) : (
            <>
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
            </>
          )}

          {posted && (
            <span className="flex items-center gap-1 shrink-0">
              <Clock size={12} className="shrink-0" />
              {posted}
            </span>
          )}
        </div>

        {!isGrid && job.description && (
          <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-3">{job.description}</p>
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
            : 'flex-row sm:flex-col sm:items-end sm:justify-center px-4 sm:px-5 py-3 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[170px]'}`}
      >
        {salary && (
          <div className="text-xs font-bold text-gray-900 sm:mb-1">
            {salary}<span className="font-normal text-gray-400">/mo</span>
          </div>
        )}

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
            disabled={isApplying || subscriptionLoading}
            className={`inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap disabled:opacity-60
              ${canApply || subscriptionLoading
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-zinc-900 hover:bg-zinc-700 text-white'}`}
          >
            {isApplying && <Loader2 size={13} className="animate-spin" />}
            {!isApplying && !subscriptionLoading && !canApply && <Lock size={12} />}
            {isApplying
              ? 'Applying…'
              : subscriptionLoading
                ? 'Checking access…'
                : canApply
                  ? '1-Click Apply'
                  : 'Unlock to apply'}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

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

  // Upgrade modal: null = closed, otherwise holds the job the user tried to apply for.
  const [upgradeModal, setUpgradeModal] = useState(null);

  const isLoggedIn = !!localStorage.getItem('authToken');

  // Subscription
  const [entitlements, setEntitlements] = useState({});
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);

  const canApply = entitlements.applyToAllJobs === true;
  const canBulkApply = entitlements.bulkApplications === true;
  const canViewFullJobInfo = entitlements.fullJobInformation === true;

  // Show selling UI only once we KNOW the user is a logged-in free user.
  const showUpsell = isLoggedIn && !subscriptionLoading && !canViewFullJobInfo;

  const goToUpgrade = () => {
    window.location.assign(UPGRADE_PATH);
  };

  useEffect(() => {
    let cancelled = false;

    const loadSubscription = async () => {
      if (!isLoggedIn) {
        setEntitlements({});
        setSubscriptionLoading(false);
        return;
      }

      try {
        const response = await getMySubscription();
        if (!cancelled) {
          setEntitlements(
            response.entitlements ??
            response.plan?.entitlements ??
            response.subscription?.planSnapshot?.entitlements ??
            {}
          );
        }
      } catch (err) {
        console.error('Unable to load subscription:', err);
        if (!cancelled) setEntitlements({});
      } finally {
        if (!cancelled) setSubscriptionLoading(false);
      }
    };

    loadSubscription();
    return () => { cancelled = true; };
  }, [isLoggedIn]);

  // Batch application state
  const [recommendations, setRecommendations] = useState([]);
  const [selectedRecommendationIds, setSelectedRecommendationIds] = useState([]);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [batchSubmitting, setBatchSubmitting] = useState(false);
  const [batchResults, setBatchResults] = useState(null);
  const [recommendationCvId, setRecommendationCvId] = useState(null);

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

  const openRecommendations = async (appliedJobId, cvId) => {
    setRecommendationsLoading(true);
    try {
      const response = await getRecommendedJobs(appliedJobId, cvId);
      const recJobs = response.data ?? [];

      if (recJobs.length === 0) {
        showToast('Application submitted! No additional matching jobs found.');
        return;
      }

      setRecommendations(recJobs);
      setSelectedRecommendationIds([]);
      setRecommendationCvId(cvId || null);
      setBatchResults(null);
      setRecommendationsOpen(true);
    } catch (err) {
      // Recommendations are optional. Never undo a successful application.
      console.error('Could not load job recommendations:', err);
      showToast('Application submitted successfully!');
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const handleApplicationSuccess = async (job, cvId) => {
    setJobs((prev) =>
      prev.map((item) => (item._id === job._id ? { ...item, applicationStatus: 'applied' } : item))
    );

    if (canBulkApply) {
      await openRecommendations(job._id, cvId);
    } else {
      showToast('Application submitted successfully!');
    }
  };

  const runApply = async (job, cvId) => {
    setApplyingId(job._id);
    try {
      await applyToJob(job._id, cvId);
      await handleApplicationSuccess(job, cvId);
    } catch (err) {
      if (err.message?.toLowerCase().includes('default cv')) throw err;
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

    if (subscriptionLoading) {
      showToast('Checking your subscription. Please wait.', 'error');
      return;
    }

    // Free users: open the upgrade modal (a pitch) instead of an error toast.
    if (!canApply) {
      setUpgradeModal(job);
      return;
    }

    try {
      await runApply(job);
    } catch (err) {
      if (!err.message?.toLowerCase().includes('default cv')) {
        showToast(err.message || 'Unable to apply. Please try again.', 'error');
        return;
      }

      setCvPickerLoading(true);
      setCvPickerJob(job);

      try {
        const response = await getCVs();
        setCvs(response.data ?? []);
      } catch {
        showToast('Unable to load your CVs.', 'error');
        setCvPickerJob(null);
      } finally {
        setCvPickerLoading(false);
      }
    }
  };

  const handleCvSelected = async (cvId) => {
    if (!canApply || subscriptionLoading) {
      setCvPickerJob(null);
      setUpgradeModal(cvPickerJob);
      return;
    }

    const job = cvPickerJob;
    if (!job) return;

    setApplyingId(job._id);
    try {
      await applyToJob(job._id, cvId);
      setCvPickerJob(null);
      await handleApplicationSuccess(job, cvId);
    } catch (err) {
      showToast(err.message || 'Unable to apply. Please try again.', 'error');
    } finally {
      setApplyingId(null);
    }
  };

  const handleToggleSave = async (job) => {
    if (!isLoggedIn) {
      showToast('Please sign in to save jobs.', 'error');
      return;
    }
    const wasSaved = job.isSaved;
    setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: !wasSaved } : j)));
    try {
      if (wasSaved) await unsaveJob(job._id);
      else await saveJob(job._id);
    } catch (err) {
      setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: wasSaved } : j)));
      showToast(err.message || 'Unable to update wishlist.', 'error');
    }
  };

  const toggleRecommendation = (jobId) => {
    if (!selectedRecommendationIds.includes(jobId) && selectedRecommendationIds.length >= 10) {
      showToast('You can select up to 10 jobs at a time.', 'error');
      return;
    }
    setSelectedRecommendationIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const toggleAllRecommendations = () => {
    setSelectedRecommendationIds((prev) =>
      prev.length === recommendations.length
        ? []
        : recommendations.slice(0, 10).map((job) => job._id)
    );
  };

  const submitBatchApplications = async () => {
    if (
      !canBulkApply ||
      selectedRecommendationIds.length === 0 ||
      selectedRecommendationIds.length > 10 ||
      batchSubmitting
    ) {
      if (!canBulkApply) showToast('Bulk applications are available on the Advance plan.', 'error');
      return;
    }

    setBatchSubmitting(true);
    try {
      const result = await applyToJobsBatch(selectedRecommendationIds, recommendationCvId);
      setBatchResults(result);

      const successfulIds = new Set(
        (result.data ?? [])
          .filter((item) => ['submitted', 'already_applied'].includes(item.status))
          .map((item) => item.jobId)
      );

      setJobs((prev) =>
        prev.map((job) => (successfulIds.has(job._id) ? { ...job, applicationStatus: 'applied' } : job))
      );
    } catch (err) {
      showToast(err.message || 'Unable to process the selected applications.', 'error');
    } finally {
      setBatchSubmitting(false);
    }
  };

  const closeRecommendations = () => {
    if (batchSubmitting) return;
    setRecommendationsOpen(false);
    setRecommendations([]);
    setSelectedRecommendationIds([]);
    setBatchResults(null);
    setRecommendationCvId(null);
  };

  const filtered = useMemo(() => jobs.filter((j) => {
    if (search) {
      const q = search.toLowerCase();
      // Free users: don't search the masked company name ("Confidential Employer").
      const fields = canViewFullJobInfo
        ? [j.title, j.company_name, ...(j.tags ?? [])]
        : [j.title, ...(j.tags ?? [])];
      if (!fields.join(' ').toLowerCase().includes(q)) return false;
    }
    if (workplaceFilter !== 'all' && j.workplaceType !== workplaceFilter) return false;
    if (employmentFilter !== 'all' && j.employmentType !== employmentFilter) return false;
    return true;
  }), [jobs, search, workplaceFilter, employmentFilter, canViewFullJobInfo]);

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

        {/* Upgrade banner (free users only) */}
        {showUpsell && <UpgradeBanner totalJobs={meta?.total} onUpgrade={goToUpgrade} />}

        {/* Search + controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              placeholder={canViewFullJobInfo ? 'Search by title, company or tag…' : 'Search by title or tag…'}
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
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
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
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${workplaceFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'}`}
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
                  className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${employmentFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'}`}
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
            {filtered.map((job, index) => (
              <React.Fragment key={job._id}>
                <PlatformJobCard
                  job={job}
                  view={view}
                  onApply={handleApply}
                  onToggleSave={handleToggleSave}
                  onUpgrade={() => setUpgradeModal(job)}
                  applyingId={applyingId}
                  canApply={canApply}
                  canViewFullJobInfo={canViewFullJobInfo}
                  subscriptionLoading={subscriptionLoading}
                />

                {/* Inline upsell, list view only so the grid stays aligned */}
                {showUpsell && view === 'list' && (index + 1) % INLINE_UPSELL_EVERY === 0 && (
                  <InlineUpsell onUpgrade={goToUpgrade} />
                )}
              </React.Fragment>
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
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'}`}
        >
          {toast.message}
        </div>
      )}

      {/* Upgrade modal */}
      {upgradeModal && (
        <UpgradeModal
          job={upgradeModal}
          onClose={() => setUpgradeModal(null)}
          onUpgrade={goToUpgrade}
        />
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

      {recommendationsOpen && (
        <JobRecommendationsModal
          jobs={recommendations}
          selectedIds={selectedRecommendationIds}
          onToggle={toggleRecommendation}
          onSelectAll={toggleAllRecommendations}
          onSubmit={submitBatchApplications}
          onSkip={closeRecommendations}
          submitting={batchSubmitting}
          results={batchResults}
          completed={!!batchResults}
        />
      )}

      <AuthenticatedFooter />
    </React.Fragment>
  );
}

// BEFORE SELLING UPDATE

// import React, { useState, useEffect, useMemo } from 'react';
// import {
//   Building2, MapPin, Search, X, Clock, LayoutList, LayoutGrid,
//   Briefcase, SlidersHorizontal, RefreshCcw, AlertCircle, Heart,
//   CheckCircle2, Loader2, ChevronLeft, ChevronRight, Wifi
// } from 'lucide-react';
// import { getPlatformJobs, applyToJob, getRecommendedJobs, applyToJobsBatch, } from '../api/applications';
// import { saveJob, unsaveJob } from '../api/wishlist';
// import { getCVs } from '../api/cvs';
// import AuthenticatedFooter from '../components/AuthenticatedFooter';
// import { getMySubscription } from '../api/subscripions';

// // ─── Category config — mirrors JobsPage.jsx ──────────────────────────────────
// const CAT = {
//   Engineering: { border: '#6366f1', bg: '#eef2ff', text: '#3730a3' },
//   Design: { border: '#a855f7', bg: '#faf5ff', text: '#6b21a8' },
//   Data: { border: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
//   Management: { border: '#3b82f6', bg: '#eff6ff', text: '#1e40af' },
//   Security: { border: '#ef4444', bg: '#fef2f2', text: '#991b1b' },
//   DevOps: { border: '#14b8a6', bg: '#f0fdfa', text: '#0f766e' },
//   Sales: { border: '#f97316', bg: '#fff7ed', text: '#9a3412' },
//   Marketing: { border: '#ec4899', bg: '#fdf2f8', text: '#9d174d' },
//   HR: { border: '#06b6d4', bg: '#ecfeff', text: '#155e75' },
//   Finance: { border: '#65a30d', bg: '#f7fee7', text: '#3f6212' },
//   Other: { border: '#6b7280', bg: '#f9fafb', text: '#374151' },
// };

// const STATUS_CFG = {
//   applied: { label: 'Applied', bg: '#eff6ff', text: '#1e40af' },
//   under_review: { label: 'Under review', bg: '#fffbeb', text: '#92400e' },
//   shortlisted: { label: 'Shortlisted', bg: '#faf5ff', text: '#6b21a8' },
//   invited: { label: 'Invited', bg: '#f0fdf4', text: '#15803d' },
//   rejected: { label: 'Not selected', bg: '#f9fafb', text: '#6b7280' },
//   withdrawn: { label: 'Withdrawn', bg: '#f9fafb', text: '#6b7280' },
// };

// function deriveCategory(title = '', tags = []) {
//   const t = [title, ...tags].join(' ').toLowerCase();
//   if (/\bdesign\b|figma|ui\/ux|\bux\b/i.test(t)) return 'Design';
//   if (/\bdata\b|analytics|machine learning|\bml\b|\bai\b|data scientist/i.test(t)) return 'Data';
//   if (/product manager|scrum master|project manager/i.test(t)) return 'Management';
//   if (/security|cyber|penetration|soc analyst/i.test(t)) return 'Security';
//   if (/devops|sre|cloud|aws|azure|gcp|kubernetes|terraform/i.test(t)) return 'DevOps';
//   if (/\bsales\b|business development/i.test(t)) return 'Sales';
//   if (/marketing|seo|growth|content|social media/i.test(t)) return 'Marketing';
//   if (/\bhr\b|human resources|recruitment|talent acquisition/i.test(t)) return 'HR';
//   if (/finance|accounting|\btax\b|audit/i.test(t)) return 'Finance';
//   if (/engineer|developer|programmer|backend|frontend|fullstack|react|node|python|java(?!script)/i.test(t)) return 'Engineering';
//   return 'Other';
// }

// function formatPosted(createdAt) {
//   if (!createdAt) return null;
//   const days = Math.floor((Date.now() - new Date(createdAt).getTime()) / 86_400_000);
//   if (days === 0) return 'Today';
//   if (days === 1) return 'Yesterday';
//   if (days < 7) return `${days}d ago`;
//   if (days < 30) return `${Math.floor(days / 7)}w ago`;
//   return `${Math.floor(days / 30)}mo ago`;
// }

// function formatSalary(min, max) {
//   if (!min && !max) return null;
//   const fmt = (n) => `₦${(n / 1000).toFixed(0)}k`;
//   if (min && max) return `${fmt(min)} – ${fmt(max)}`;
//   return fmt(min || max);
// }

// // ─── Skeleton ─────────────────────────────────────────────────────────────────

// function SkeletonCard() {
//   return (
//     <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse" style={{ borderLeft: '4px solid #e5e7eb' }}>
//       <div className="p-4 md:p-5 flex flex-col sm:flex-row gap-4">
//         <div className="flex-1 space-y-3">
//           <div className="h-5 w-20 bg-gray-200 rounded-full" />
//           <div className="h-5 bg-gray-200 rounded w-3/4" />
//           <div className="h-4 bg-gray-100 rounded w-1/2" />
//         </div>
//         <div className="sm:w-36 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 shrink-0">
//           <div className="h-8 w-28 bg-gray-200 rounded-xl" />
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── CV picker modal (shown only if no default CV / apply needs a choice) ────

// function CvPickerModal({ cvs, onSelect, onClose, submitting }) {
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
//       <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
//         <h2 className="text-lg font-bold text-zinc-950">Choose a CV to apply with</h2>
//         <p className="mt-1.5 text-sm text-gray-500">
//           You don't have a default CV set. Pick one to attach to this application.
//         </p>

//         <div className="mt-5 space-y-2 max-h-64 overflow-y-auto">
//           {cvs.length === 0 ? (
//             <p className="text-sm text-gray-400 text-center py-6">
//               You don't have any CVs yet — create one first.
//             </p>
//           ) : (
//             cvs.map((cv) => (
//               <button
//                 key={cv._id}
//                 disabled={submitting}
//                 onClick={() => onSelect(cv._id)}
//                 className="w-full text-left px-4 py-3 rounded-xl border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all disabled:opacity-50"
//               >
//                 <p className="text-sm font-semibold text-zinc-900">{cv.title}</p>
//                 <p className="text-xs text-gray-400 mt-0.5">{cv.personalInfo?.fullName}</p>
//               </button>
//             ))
//           )}
//         </div>

//         <button
//           onClick={onClose}
//           disabled={submitting}
//           className="mt-5 w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 transition disabled:opacity-50"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// }

// function JobRecommendationsModal({
//   jobs,
//   selectedIds,
//   onToggle,
//   onSelectAll,
//   onSubmit,
//   onSkip,
//   submitting,
//   results,
//   completed,
// }) {
//   const selectedCount = selectedIds.length;

//   const resultStyles = {
//     submitted: 'bg-emerald-50 text-emerald-700',
//     already_applied: 'bg-amber-50 text-amber-700',
//     failed: 'bg-red-50 text-red-700',
//   };

//   const resultLabels = {
//     submitted: 'Application submitted',
//     already_applied: 'Already applied',
//     failed: 'Could not apply',
//   };

//   return (
//     <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-3 py-5 backdrop-blur-sm">
//       <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
//         <div className="border-b border-gray-100 p-5 sm:p-6">
//           <div className="flex items-start justify-between gap-3">
//             <div>
//               <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
//                 <Briefcase size={13} />
//                 PERSONALIZED FOR YOU
//               </span>

//               <h2 className="mt-3 text-xl font-extrabold text-zinc-950">
//                 {completed ? 'Application results' : 'More jobs worth exploring'}
//               </h2>

//               <p className="mt-1.5 text-sm leading-relaxed text-gray-500">
//                 {completed
//                   ? 'Here is the outcome for each selected job.'
//                   : 'Based on your CV, these jobs may be a good fit. Select the ones you want to apply for.'}
//               </p>
//             </div>

//             <button
//               type="button"
//               onClick={onSkip}
//               disabled={submitting}
//               aria-label="Close recommendations"
//               className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
//             >
//               <X size={19} />
//             </button>
//           </div>

//           {!completed && (
//             <div className="mt-4 flex items-center justify-between gap-3">
//               <p className="text-xs font-medium text-gray-500">
//                 {selectedCount} of {jobs.length} selected
//               </p>

//               <button
//                 type="button"
//                 onClick={onSelectAll}
//                 disabled={submitting || jobs.length === 0}
//                 className="text-xs font-bold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
//               >
//                 {selectedCount === jobs.length ? 'Clear selection' : 'Select all'}
//               </button>
//             </div>
//           )}
//         </div>

//         <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
//           {completed && results ? (
//             <>
//               <div className="grid grid-cols-3 gap-2">
//                 {[
//                   {
//                     label: 'Submitted',
//                     count: results.summary?.submitted ?? 0,
//                     style: 'bg-emerald-50 text-emerald-700',
//                   },
//                   {
//                     label: 'Already applied',
//                     count: results.summary?.alreadyApplied ?? 0,
//                     style: 'bg-amber-50 text-amber-700',
//                   },
//                   {
//                     label: 'Failed',
//                     count: results.summary?.failed ?? 0,
//                     style: 'bg-red-50 text-red-700',
//                   },
//                 ].map((item) => (
//                   <div key={item.label} className={`rounded-xl p-3 ${item.style}`}>
//                     <p className="text-xl font-extrabold">{item.count}</p>
//                     <p className="mt-0.5 text-[11px] font-semibold">{item.label}</p>
//                   </div>
//                 ))}
//               </div>

//               {results.data?.map((result) => {
//                 const job = jobs.find((item) => item._id === result.jobId);

//                 return (
//                   <div
//                     key={result.jobId}
//                     className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 p-4"
//                   >
//                     <div className="min-w-0">
//                       <p className="break-words text-sm font-bold text-zinc-900">
//                         {job?.title || 'Job application'}
//                       </p>
//                       {job?.company_name && (
//                         <p className="mt-1 text-xs text-gray-500">
//                           {job.company_name}
//                         </p>
//                       )}
//                       <p className="mt-2 text-xs leading-relaxed text-gray-500">
//                         {result.message}
//                       </p>
//                     </div>

//                     <span
//                       className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${resultStyles[result.status] || 'bg-gray-100 text-gray-600'
//                         }`}
//                     >
//                       {resultLabels[result.status] || result.status}
//                     </span>
//                   </div>
//                 );
//               })}
//             </>
//           ) : (
//             jobs.map((job) => {
//               const selected = selectedIds.includes(job._id);
//               const salary = formatSalary(job.minSalary, job.maxSalary);

//               return (
//                 <label
//                   key={job._id}
//                   className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${selected
//                     ? 'border-emerald-500 bg-emerald-50/50'
//                     : 'border-gray-200 hover:border-emerald-300'
//                     }`}
//                 >
//                   <input
//                     type="checkbox"
//                     checked={selected}
//                     onChange={() => onToggle(job._id)}
//                     disabled={submitting}
//                     className="mt-1 h-4 w-4 accent-emerald-600"
//                   />

//                   <div className="min-w-0 flex-1">
//                     <div className="flex flex-wrap items-start justify-between gap-2">
//                       <p className="text-sm font-bold leading-snug text-zinc-900">
//                         {job.title}
//                       </p>

//                       {Number.isFinite(job.matchScore) && (
//                         <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
//                           {job.matchScore} match points
//                         </span>
//                       )}
//                     </div>

//                     <p className="mt-1 text-xs text-gray-500">
//                       {job.company_name}
//                       {job.location ? ` · ${job.location}` : ''}
//                     </p>

//                     <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
//                       {job.workplaceType && (
//                         <span className="rounded-md bg-gray-100 px-2 py-1 capitalize text-gray-600">
//                           {job.workplaceType}
//                         </span>
//                       )}

//                       {job.employmentType && (
//                         <span className="rounded-md bg-gray-100 px-2 py-1 capitalize text-gray-600">
//                           {job.employmentType.replaceAll('-', ' ')}
//                         </span>
//                       )}

//                       {salary && (
//                         <span className="font-semibold text-gray-700">
//                           {salary}/mo
//                         </span>
//                       )}
//                     </div>

//                     {job.matchedSkills?.length > 0 && (
//                       <div className="mt-3 flex flex-wrap gap-1.5">
//                         {job.matchedSkills.map((skill) => (
//                           <span
//                             key={skill}
//                             className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-100"
//                           >
//                             {skill}
//                           </span>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 </label>
//               );
//             })
//           )}
//         </div>

//         <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-4 sm:flex-row sm:justify-end sm:p-5">
//           <button
//             type="button"
//             onClick={onSkip}
//             disabled={submitting}
//             className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
//           >
//             {completed ? 'Close' : 'No thanks'}
//           </button>

//           {!completed && (
//             <button
//               type="button"
//               onClick={onSubmit}
//               disabled={submitting || selectedCount === 0}
//               className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
//             >
//               {submitting && <Loader2 size={15} className="animate-spin" />}
//               {submitting
//                 ? 'Submitting applications…'
//                 : `Apply to ${selectedCount} selected`}
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Job card ─────────────────────────────────────────────────────────────────

// // function PlatformJobCard({ job, view, onApply, onToggleSave, applyingId }) {
// function PlatformJobCard({
//   job,
//   view,
//   onApply,
//   onToggleSave,
//   applyingId,
//   canApply,
//   canViewFullJobInfo,
//   subscriptionLoading,
// }) {
//   const category = deriveCategory(job.title, job.tags);
//   const cfg = CAT[category] ?? CAT.Other;
//   const salary = formatSalary(job.minSalary, job.maxSalary);
//   const posted = formatPosted(job.createdAt);
//   const isGrid = view === 'grid';
//   const isApplying = applyingId === job._id;
//   const status = job.applicationStatus;
//   const statusCfg = status ? STATUS_CFG[status] : null;

//   return (
//     <div
//       className={`bg-white rounded-2xl border border-gray-100 overflow-hidden
//         hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200
//         ${isGrid ? 'flex flex-col' : 'flex flex-col sm:flex-row sm:items-stretch'}`}
//       style={{ borderLeft: `4px solid ${cfg.border}` }}
//     >
//       <div className={`flex-1 min-w-0 p-4 md:p-5 ${!isGrid ? 'sm:pr-4' : ''}`}>
//         <div className="flex items-start justify-between gap-2">
//           <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
//             <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: cfg.bg, color: cfg.text }}>
//               {category}
//             </span>
//             <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium capitalize">
//               {job.employmentType?.replace('-', ' ')}
//             </span>
//             <span
//               className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold"
//               style={{
//                 background: job.workplaceType === 'remote' ? '#f0fdf4' : '#f8fafc',
//                 color: job.workplaceType === 'remote' ? '#15803d' : '#334155',
//               }}
//             >
//               {job.workplaceType === 'remote' && <Wifi size={10} />}
//               <span className="capitalize">{job.workplaceType}</span>
//             </span>
//           </div>

//           {/* Wishlist heart */}
//           <button
//             onClick={() => onToggleSave(job)}
//             className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
//             title={job.isSaved ? 'Remove from wishlist' : 'Save job'}
//           >
//             <Heart
//               size={17}
//               className={job.isSaved ? 'text-emerald-600' : 'text-gray-300'}
//               fill={job.isSaved ? '#059669' : 'none'}
//             />
//           </button>
//         </div>

//         <h3 className="font-bold text-base text-zinc-900 leading-snug mb-1.5 line-clamp-2">
//           {job.title}
//         </h3>

//         <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-medium mb-3">
//           {/* <span className="flex items-center gap-1 min-w-0">
//             <Building2 size={12} className="shrink-0" />
//             <span className="truncate">{job.company_name}</span>
//           </span>
//           {job.location && (
//             <span className="flex items-center gap-1 shrink-0">
//               <MapPin size={12} className="shrink-0" />
//               {job.location}
//             </span>
//           )} */}
//           {/* For Subscribed Users */}
//           <span className="flex items-center gap-1 min-w-0">
//             <Building2 size={12} className="shrink-0" />
//             <span className="truncate">
//               {canViewFullJobInfo
//                 ? job.company_name
//                 : 'Verified employer'}
//             </span>
//           </span>

//           <span className="flex items-center gap-1 shrink-0">
//             <MapPin size={12} className="shrink-0" />
//             {canViewFullJobInfo
//               ? job.location
//               : 'Location available to subscribers'}
//           </span>
//           {posted && (
//             <span className="flex items-center gap-1 shrink-0">
//               <Clock size={12} className="shrink-0" />
//               {posted}
//             </span>
//           )}
//         </div>

//         {!isGrid && job.description && (
//           <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-3">
//             {job.description}
//           </p>
//         )}

//         {job.tags?.length > 0 && (
//           <div className="flex flex-wrap gap-1.5">
//             {job.tags.slice(0, 5).map((tag) => (
//               <span key={tag} className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: '#f0fdf4', color: '#15803d' }}>
//                 {tag}
//               </span>
//             ))}
//           </div>
//         )}
//       </div>

//       <div
//         className={`flex shrink-0 items-center gap-3
//           ${isGrid
//             ? 'flex-row justify-between border-t border-gray-100 px-4 py-3'
//             : 'flex-row sm:flex-col sm:items-end sm:justify-center px-4 sm:px-5 py-3 sm:py-5 sm:border-l sm:border-gray-100 sm:min-w-[160px]'
//           }`}
//       >
//         {salary && <div className="text-xs font-bold text-gray-900 sm:mb-1">{salary}<span className="font-normal text-gray-400">/mo</span></div>}

//         {statusCfg ? (
//           <span
//             className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
//             style={{ background: statusCfg.bg, color: statusCfg.text }}
//           >
//             <CheckCircle2 size={12} />
//             {statusCfg.label}
//           </span>
//         ) : (
//           // <button
//           //   onClick={() => onApply(job)}
//           //   disabled={isApplying}
//           //   className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700
//           //              text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap disabled:opacity-60"
//           // >
//           //   {isApplying ? <Loader2 size={13} className="animate-spin" /> : null}
//           //   {isApplying ? 'Applying…' : '1-Click Apply'}
//           // </button>

//           <button
//             onClick={() => onApply(job)}
//             disabled={isApplying || subscriptionLoading}
//             className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700
//              text-white text-xs font-bold rounded-xl transition-all whitespace-nowrap disabled:opacity-60"
//           >
//             {isApplying && <Loader2 size={13} className="animate-spin" />}

//             {isApplying
//               ? 'Applying…'
//               : subscriptionLoading
//                 ? 'Checking access…'
//                 : canApply
//                   ? '1-Click Apply'
//                   : 'Upgrade to Apply'}
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }

// // ─── Main page ────────────────────────────────────────────────────────────────

// export default function PlatformJobsPage() {
//   const [jobs, setJobs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [page, setPage] = useState(1);
//   const [meta, setMeta] = useState(null);

//   const [search, setSearch] = useState('');
//   const [workplaceFilter, setWorkplaceFilter] = useState('all');
//   const [employmentFilter, setEmploymentFilter] = useState('all');
//   const [view, setView] = useState('list');
//   const [showFilters, setShowFilters] = useState(true);

//   const [applyingId, setApplyingId] = useState(null);
//   const [toast, setToast] = useState(null);
//   const [cvPickerJob, setCvPickerJob] = useState(null);
//   const [cvs, setCvs] = useState([]);
//   const [cvPickerLoading, setCvPickerLoading] = useState(false);

//   const isLoggedIn = !!localStorage.getItem('authToken');

//   // Adding subscription functionality:
//   const [entitlements, setEntitlements] = useState({});
//   const [subscriptionLoading, setSubscriptionLoading] = useState(true);

//   const canApply = entitlements.applyToAllJobs === true;
//   const canBulkApply = entitlements.bulkApplications === true;
//   const canViewFullJobInfo = entitlements.fullJobInformation === true;

//   useEffect(() => {
//     let cancelled = false;

//     const loadSubscription = async () => {
//       if (!isLoggedIn) {
//         setEntitlements({});
//         setSubscriptionLoading(false);
//         return;
//       }

//       try {
//         const response = await getMySubscription();

//         if (!cancelled) {
//           setEntitlements(
//             response.entitlements ??
//             response.plan?.entitlements ??
//             response.subscription?.planSnapshot?.entitlements ??
//             {}
//           );
//         }
//       } catch (err) {
//         console.error('Unable to load subscription:', err);

//         if (!cancelled) {
//           setEntitlements({});
//         }
//       } finally {
//         if (!cancelled) {
//           setSubscriptionLoading(false);
//         }
//       }
//     };

//     loadSubscription();

//     return () => {
//       cancelled = true;
//     };
//   }, [isLoggedIn]);

//   // For Batch Application: Auto-Apply
//   const [recommendations, setRecommendations] = useState([]);
//   const [selectedRecommendationIds, setSelectedRecommendationIds] = useState([]);
//   const [recommendationsOpen, setRecommendationsOpen] = useState(false);
//   const [recommendationsLoading, setRecommendationsLoading] = useState(false);
//   const [batchSubmitting, setBatchSubmitting] = useState(false);
//   const [batchResults, setBatchResults] = useState(null);
//   const [recommendationCvId, setRecommendationCvId] = useState(null);

//   const showToast = (message, type = 'success') => {
//     setToast({ message, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const fetchJobs = async (p = 1) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const json = await getPlatformJobs(p, 20);
//       setJobs(json.data ?? []);
//       setMeta(json.pagination ?? null);
//     } catch (err) {
//       setError(err.message || 'Could not load jobs. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchJobs(page); }, [page]);

//   // const runApply = async (jobId, cvId) => {
//   //   setApplyingId(jobId);
//   //   try {
//   //     await applyToJob(jobId, cvId);
//   //     setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, applicationStatus: 'applied' } : j)));
//   //     showToast('Application submitted!');
//   //   } catch (err) {
//   //     if (err.message?.toLowerCase().includes('default cv')) {
//   //       // handled by caller opening the CV picker
//   //       throw err;
//   //     }
//   //     showToast(err.message || 'Unable to apply. Please try again.', 'error');
//   //   } finally {
//   //     setApplyingId(null);
//   //   }
//   // };

//   // const handleApply = async (job) => {
//   //   if (!isLoggedIn) {
//   //     showToast('Please sign in to apply.', 'error');
//   //     return;
//   //   }
//   //   try {
//   //     await runApply(job._id);
//   //   } catch (err) {
//   //     // no default CV — open picker
//   //     setCvPickerLoading(true);
//   //     setCvPickerJob(job);
//   //     try {
//   //       const res = await getCVs();
//   //       setCvs(res.data ?? []);
//   //     } catch {
//   //       showToast('Unable to load your CVs.', 'error');
//   //       setCvPickerJob(null);
//   //     } finally {
//   //       setCvPickerLoading(false);
//   //     }
//   //   }
//   // };

//   // const handleCvSelected = async (cvId) => {
//   //   const job = cvPickerJob;
//   //   setApplyingId(job._id);
//   //   try {
//   //     await applyToJob(job._id, cvId);
//   //     setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, applicationStatus: 'applied' } : j)));
//   //     showToast('Application submitted!');
//   //   } catch (err) {
//   //     showToast(err.message || 'Unable to apply. Please try again.', 'error');
//   //   } finally {
//   //     setApplyingId(null);
//   //     setCvPickerJob(null);
//   //   }
//   // };

//   // Updating the above 3 functionalities with the new batch feature

//   const openRecommendations = async (appliedJobId, cvId) => {
//     setRecommendationsLoading(true);

//     try {
//       const response = await getRecommendedJobs(appliedJobId, cvId);
//       const jobs = response.data ?? [];

//       if (jobs.length === 0) {
//         showToast('Application submitted! No additional matching jobs found.');
//         return;
//       }

//       setRecommendations(jobs);
//       setSelectedRecommendationIds([]);
//       setRecommendationCvId(cvId || null);
//       setBatchResults(null);
//       setRecommendationsOpen(true);
//     } catch (err) {
//       // Recommendations are optional. Never undo a successful application.
//       console.error('Could not load job recommendations:', err);
//       showToast('Application submitted successfully!');
//     } finally {
//       setRecommendationsLoading(false);
//     }
//   };

//   // const handleApplicationSuccess = async (job, cvId) => {
//   //   setJobs((prev) =>
//   //     prev.map((item) =>
//   //       item._id === job._id
//   //         ? { ...item, applicationStatus: 'applied' }
//   //         : item
//   //     )
//   //   );

//   //   await openRecommendations(job._id, cvId);
//   // };

//   // Updating bulk applications for only advance subscription
//   const handleApplicationSuccess = async (job, cvId) => {
//     setJobs((prev) =>
//       prev.map((item) =>
//         item._id === job._id
//           ? { ...item, applicationStatus: 'applied' }
//           : item
//       )
//     );

//     if (canBulkApply) {
//       await openRecommendations(job._id, cvId);
//     } else {
//       showToast('Application submitted successfully!');
//     }
//   };

//   const runApply = async (job, cvId) => {
//     setApplyingId(job._id);

//     try {
//       await applyToJob(job._id, cvId);
//       await handleApplicationSuccess(job, cvId);
//     } catch (err) {
//       if (err.message?.toLowerCase().includes('default cv')) {
//         throw err;
//       }

//       showToast(err.message || 'Unable to apply. Please try again.', 'error');
//     } finally {
//       setApplyingId(null);
//     }
//   };

//   // const handleApply = async (job) => {
//   //   if (!isLoggedIn) {
//   //     showToast('Please sign in to apply.', 'error');
//   //     return;
//   //   }

//   //   await runApply(job);
//   // };

//   // Making handleApply to be able to handle scenarios where no cv exists, it opens the cv window for users
//   const handleApply = async (job) => {
//     if (!isLoggedIn) {
//       showToast('Please sign in to apply.', 'error');
//       return;
//     }

//     // For Subscription Functionality
//     if (subscriptionLoading) {
//       showToast('Checking your subscription. Please wait.', 'error');
//       return;
//     }

//     if (!canApply) {
//       showToast(
//         'Upgrade your subscription to apply for jobs.',
//         'error'
//       );
//       return;
//     }

//     try {
//       await runApply(job);
//     } catch (err) {
//       if (!err.message?.toLowerCase().includes('default cv')) {
//         showToast(err.message || 'Unable to apply. Please try again.', 'error');
//         return;
//       }

//       setCvPickerLoading(true);
//       setCvPickerJob(job);

//       try {
//         const response = await getCVs();
//         setCvs(response.data ?? []);
//       } catch {
//         showToast('Unable to load your CVs.', 'error');
//         setCvPickerJob(null);
//       } finally {
//         setCvPickerLoading(false);
//       }
//     }
//   };

//   const handleCvSelected = async (cvId) => {

//     if (!canApply || subscriptionLoading) {
//       setCvPickerJob(null);
//       showToast('Your subscription does not allow job applications.', 'error');
//       return;
//     }

//     const job = cvPickerJob;
//     if (!job) return;

//     setApplyingId(job._id);

//     try {
//       await applyToJob(job._id, cvId);
//       setCvPickerJob(null);
//       await handleApplicationSuccess(job, cvId);
//     } catch (err) {
//       showToast(err.message || 'Unable to apply. Please try again.', 'error');
//     } finally {
//       setApplyingId(null);
//     }
//   };

//   const handleToggleSave = async (job) => {
//     if (!isLoggedIn) {
//       showToast('Please sign in to save jobs.', 'error');
//       return;
//     }
//     const wasSaved = job.isSaved;
//     // optimistic update
//     setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: !wasSaved } : j)));
//     try {
//       if (wasSaved) {
//         await unsaveJob(job._id);
//       } else {
//         await saveJob(job._id);
//       }
//     } catch (err) {
//       // revert on failure
//       setJobs((prev) => prev.map((j) => (j._id === job._id ? { ...j, isSaved: wasSaved } : j)));
//       showToast(err.message || 'Unable to update wishlist.', 'error');
//     }
//   };

//   // After handlers, we now need to add in functions to further help with the batch feature
//   const toggleRecommendation = (jobId) => {
//     setSelectedRecommendationIds((prev) =>
//       prev.includes(jobId)
//         ? prev.filter((id) => id !== jobId)
//         : prev.length >= 10
//           ? prev
//           : [...prev, jobId]
//     );

//     if (
//       !selectedRecommendationIds.includes(jobId) &&
//       selectedRecommendationIds.length >= 10
//     ) {
//       showToast('You can select up to 10 jobs at a time.', 'error');
//     }
//   };

//   const toggleAllRecommendations = () => {
//     setSelectedRecommendationIds((prev) =>
//       prev.length === recommendations.length
//         ? []
//         : recommendations.slice(0, 10).map((job) => job._id)
//     );
//   };

//   const submitBatchApplications = async () => {
//     // if (
//     //   selectedRecommendationIds.length === 0 ||
//     //   selectedRecommendationIds.length > 10 ||
//     //   batchSubmitting
//     // ) {
//     //   return;
//     // }

//     // Updating batch applications with advance subscription plans
//     if (
//       !canBulkApply ||
//       selectedRecommendationIds.length === 0 ||
//       selectedRecommendationIds.length > 10 ||
//       batchSubmitting
//     ) {
//       if (!canBulkApply) {
//         showToast(
//           'Bulk applications are available on the Advance plan.',
//           'error'
//         );
//       }

//       return;
//     }

//     setBatchSubmitting(true);

//     try {
//       // const response = await applyToJobsBatch(
//       //   selectedRecommendationIds,
//       //   recommendationCvId
//       // );

//       // const result = response.data ?? response;

//       // setBatchResults(result);

//       const result = await applyToJobsBatch(
//         selectedRecommendationIds,
//         recommendationCvId
//       );

//       setBatchResults(result);

//       const successfulIds = new Set(
//         (result.data ?? [])
//           .filter((item) =>
//             ['submitted', 'already_applied'].includes(item.status)
//           )
//           .map((item) => item.jobId)
//       );

//       setJobs((prev) =>
//         prev.map((job) =>
//           successfulIds.has(job._id)
//             ? { ...job, applicationStatus: 'applied' }
//             : job
//         )
//       );
//     } catch (err) {
//       showToast(
//         err.message || 'Unable to process the selected applications.',
//         'error'
//       );
//     } finally {
//       setBatchSubmitting(false);
//     }
//   };

//   const closeRecommendations = () => {
//     if (batchSubmitting) return;

//     setRecommendationsOpen(false);
//     setRecommendations([]);
//     setSelectedRecommendationIds([]);
//     setBatchResults(null);
//     setRecommendationCvId(null);
//   };

//   const filtered = useMemo(() => jobs.filter((j) => {
//     if (search) {
//       const q = search.toLowerCase();
//       const hay = [j.title, j.company_name, ...(j.tags ?? [])].join(' ').toLowerCase();
//       if (!hay.includes(q)) return false;
//     }
//     if (workplaceFilter !== 'all' && j.workplaceType !== workplaceFilter) return false;
//     if (employmentFilter !== 'all' && j.employmentType !== employmentFilter) return false;
//     return true;
//   }), [jobs, search, workplaceFilter, employmentFilter]);

//   const hasActive = search || workplaceFilter !== 'all' || employmentFilter !== 'all';
//   const clearAll = () => { setSearch(''); setWorkplaceFilter('all'); setEmploymentFilter('all'); };

//   return (
//     <React.Fragment>
//       <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 space-y-5">

//         {/* Header banner */}
//         <div
//           className="rounded-2xl overflow-hidden p-6 md:p-8 text-white"
//           style={{ background: 'linear-gradient(135deg, #064e3b 0%, #111827 60%, #0f172a 100%)' }}
//         >
//           <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
//             <div>
//               <div className="flex items-center gap-2 mb-1.5">
//                 <span
//                   className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
//                   style={{ background: 'rgba(110,231,183,0.15)', color: '#6ee7b7', border: '1px solid rgba(110,231,183,0.25)' }}
//                 >
//                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
//                   HRNEXUS · EMPLOYER-POSTED ROLES
//                 </span>
//               </div>
//               <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-1">
//                 {meta?.total ? `${meta.total.toLocaleString()} Roles on HRNexus` : 'Platform Jobs'}
//               </h2>
//               <p className="text-sm" style={{ color: '#94a3b8' }}>
//                 Apply in one click and track your applications right here.
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Search + controls */}
//         <div className="flex flex-col sm:flex-row gap-3">
//           <div className="relative flex-1">
//             <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
//             <input
//               type="text"
//               placeholder="Search by title, company or tag…"
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="w-full pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-xl
//                        focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400
//                        placeholder-gray-400 text-gray-900"
//             />
//             {search && (
//               <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
//                 <X size={14} />
//               </button>
//             )}
//           </div>

//           <div className="flex items-center gap-2 shrink-0">
//             <button
//               onClick={() => fetchJobs(page)}
//               disabled={loading}
//               className="p-2.5 rounded-xl bg-white border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-all disabled:opacity-50"
//             >
//               <RefreshCcw size={15} className={loading ? 'animate-spin' : ''} />
//             </button>

//             <button
//               onClick={() => setShowFilters((f) => !f)}
//               className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${showFilters ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
//                 }`}
//             >
//               <SlidersHorizontal size={14} />
//               Filters
//             </button>

//             <div className="flex bg-white border border-gray-200 rounded-xl overflow-hidden">
//               {[['list', <LayoutList size={15} />], ['grid', <LayoutGrid size={15} />]].map(([v, icon]) => (
//                 <button
//                   key={v}
//                   onClick={() => setView(v)}
//                   className={`px-3 py-2.5 transition-colors ${view === v ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-800'}`}
//                 >
//                   {icon}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Filter panel */}
//         {showFilters && (
//           <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-5 space-y-3.5">
//             <div className="flex items-center gap-2 flex-wrap">
//               <span className="text-xs font-semibold text-gray-400 min-w-fit">Workplace</span>
//               {[['all', 'Anywhere'], ['remote', 'Remote'], ['hybrid', 'Hybrid'], ['on-site', 'On-site']].map(([v, l]) => (
//                 <button
//                   key={v}
//                   onClick={() => setWorkplaceFilter(v)}
//                   className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${workplaceFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'
//                     }`}
//                 >
//                   {l}
//                 </button>
//               ))}
//             </div>
//             <div className="h-px bg-gray-100" />
//             <div className="flex items-center gap-2 flex-wrap">
//               <span className="text-xs font-semibold text-gray-400 min-w-fit">Employment</span>
//               {[['all', 'All Types'], ['full-time', 'Full-time'], ['part-time', 'Part-time'], ['contract', 'Contract'], ['internship', 'Internship']].map(([v, l]) => (
//                 <button
//                   key={v}
//                   onClick={() => setEmploymentFilter(v)}
//                   className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all ${employmentFilter === v ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400'
//                     }`}
//                 >
//                   {l}
//                 </button>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* Results count */}
//         <div className="flex items-center justify-between gap-3 min-h-[24px]">
//           <p className="text-sm text-gray-500">
//             {loading ? (
//               <span className="inline-block h-4 w-40 bg-gray-200 rounded animate-pulse" />
//             ) : (
//               <>
//                 <span className="font-bold text-gray-900">{filtered.length}</span>{' '}
//                 {filtered.length === 1 ? 'role' : 'roles'}
//                 {hasActive && <span className="text-gray-400"> of {jobs.length} on this page</span>}
//               </>
//             )}
//           </p>
//           {hasActive && !loading && (
//             <button onClick={clearAll} className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-800">
//               <X size={13} /> Clear filters
//             </button>
//           )}
//         </div>

//         {/* Content */}
//         {error ? (
//           <div className="flex flex-col items-center py-20 text-center">
//             <AlertCircle size={44} className="text-red-400 mb-3 opacity-60" />
//             <p className="text-base font-semibold text-gray-700 mb-1">Couldn't load jobs</p>
//             <p className="text-sm text-gray-400 mb-5 max-w-sm">{error}</p>
//             <button onClick={() => fetchJobs(page)} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors">
//               Try again
//             </button>
//           </div>
//         ) : loading ? (
//           <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
//             {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
//           </div>
//         ) : filtered.length === 0 ? (
//           <div className="text-center py-20">
//             <Briefcase size={44} className="mx-auto mb-3 text-gray-300" />
//             <p className="text-base font-semibold text-gray-500 mb-1">No roles match your filters</p>
//             <p className="text-sm text-gray-400">Try different keywords or clear some filters.</p>
//           </div>
//         ) : (
//           <div className={view === 'grid' ? 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4' : 'flex flex-col gap-3'}>
//             {filtered.map((job) => (
//               // <PlatformJobCard
//               //   key={job._id}
//               //   job={job}
//               //   view={view}
//               //   onApply={handleApply}
//               //   onToggleSave={handleToggleSave}
//               //   applyingId={applyingId}
//               // />

//               // Updating with subscription functionality
//               <PlatformJobCard
//                 key={job._id}
//                 job={job}
//                 view={view}
//                 onApply={handleApply}
//                 onToggleSave={handleToggleSave}
//                 applyingId={applyingId}
//                 canApply={canApply}
//                 canViewFullJobInfo={canViewFullJobInfo}
//                 subscriptionLoading={subscriptionLoading}
//               />
//             ))}
//           </div>
//         )}

//         {/* Pagination */}
//         {!error && !loading && meta && meta.last_page > 1 && (
//           <div className="flex items-center justify-center gap-2 pt-2 pb-4">
//             <button
//               onClick={() => setPage((p) => Math.max(1, p - 1))}
//               disabled={page <= 1}
//               className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40"
//             >
//               <ChevronLeft size={15} />
//             </button>
//             <span className="text-xs text-gray-500 font-medium px-2">Page {page} of {meta.last_page}</span>
//             <button
//               onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
//               disabled={page >= meta.last_page}
//               className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-emerald-400 hover:text-emerald-600 disabled:opacity-40"
//             >
//               <ChevronRight size={15} />
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Toast */}
//       {toast && (
//         <div
//           className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
//             }`}
//         >
//           {toast.message}
//         </div>
//       )}

//       {/* CV picker modal */}
//       {cvPickerJob && (
//         <CvPickerModal
//           cvs={cvs}
//           submitting={cvPickerLoading || applyingId === cvPickerJob._id}
//           onSelect={handleCvSelected}
//           onClose={() => setCvPickerJob(null)}
//         />
//       )}

//       {recommendationsOpen && (
//         <JobRecommendationsModal
//           jobs={recommendations}
//           selectedIds={selectedRecommendationIds}
//           onToggle={toggleRecommendation}
//           onSelectAll={toggleAllRecommendations}
//           onSubmit={submitBatchApplications}
//           onSkip={closeRecommendations}
//           submitting={batchSubmitting}
//           results={batchResults}
//           completed={!!batchResults}
//         />
//       )}

//       <AuthenticatedFooter />
//     </React.Fragment>
//   );
// }