import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Mail, Phone, MapPin, Briefcase, Clock,
  AlertCircle, Users, Lock, Eye, CheckCircle2, XCircle,
  Sparkles, RefreshCw, RefreshW, ChevronDown, GraduationCap
} from 'lucide-react';
import {
  getApplicantsForJob, markUnderReview, shortlistCandidate,
  inviteCandidate, rejectCandidate
} from '../../api/applications';

const STATUS_CFG = {
  applied: { label: 'Applied', bg: '#eff6ff', text: '#1e40af', dot: '#3b82f6' },
  under_review: { label: 'Under review', bg: '#fffbeb', text: '#92400e', dot: '#f59e0b' },
  shortlisted: { label: 'Shortlisted', bg: '#faf5ff', text: '#6b21a8', dot: '#a855f7' },
  invited: { label: 'Invited', bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  rejected: { label: 'Not selected', bg: '#f9fafb', text: '#6b7280', dot: '#9ca3af' },
  withdrawn: { label: 'Withdrawn', bg: '#f9fafb', text: '#6b7280', dot: '#9ca3af' },
};

function StatusPill({ status }) {
  const cfg = STATUS_CFG[status] ?? STATUS_CFG.applied;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
      style={{ background: cfg.bg, color: cfg.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

function ConfirmModal({ title, description, confirmLabel, onConfirm, onCancel, loading, tone = 'emerald' }) {
  const toneClasses = tone === 'red'
    ? 'bg-red-600 hover:bg-red-700'
    : 'bg-emerald-600 hover:bg-emerald-700';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-zinc-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-500">{description}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${toneClasses}`}
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Working…
              </>
            ) : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function ApplicantCard({ application, onAction, actionLoading }) {
  const [expanded, setExpanded] = useState(false);
  const cv = application.cv;
  const info = cv?.personalInfo ?? {};
  const revealed = application.contactRevealed;
  const status = application.status;
  const isTerminal = status === 'rejected' || status === 'withdrawn';
  const isBusy = actionLoading === application._id;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-emerald-200 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex gap-4 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 font-bold">
            {(application.applicant?.fullName || '?').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-zinc-950 truncate">
                {application.applicant?.fullName || 'Applicant'}
              </h3>
              <StatusPill status={status} />
            </div>
            <p className="text-sm text-gray-500 mt-1 truncate">{cv?.title}</p>

            {/* Redacted / revealed contact info */}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
              {revealed ? (
                <>
                  {info.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail size={12} /> {info.email}
                    </span>
                  )}
                  {info.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={12} /> {info.phone}
                    </span>
                  )}
                </>
              ) : (
                <span className="flex items-center gap-1.5 text-gray-400 italic">
                  <Lock size={12} /> Contact hidden until you invite this candidate
                </span>
              )}
              {info.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={12} /> {info.location}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock size={12} /> Applied {new Date(application.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-emerald-600 shrink-0"
        >
          <Eye size={14} />
          {expanded ? 'Hide CV' : 'View CV'}
          <ChevronDown size={13} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Expanded CV preview */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
          {info.summary && (
            <p className="text-sm text-gray-600 leading-relaxed">{info.summary}</p>
          )}

          {cv?.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {cv.skills.map((s) => (
                <span key={s} className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700">
                  {s}
                </span>
              ))}
            </div>
          )}

          {cv?.experience?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-2">Experience</p>
              <div className="space-y-2">
                {cv.experience.map((exp, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <Briefcase size={13} className="text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-zinc-800">{exp.role}</span>
                      <span className="text-gray-400"> · {exp.company}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cv?.education?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400 mb-2">Education</p>
              <div className="space-y-2">
                {cv.education.map((ed, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <GraduationCap size={13} className="text-gray-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-zinc-800">{ed.degree}</span>
                      <span className="text-gray-400"> · {ed.school}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      {!isTerminal && (
        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2">
          {status === 'applied' && (
            <button
              onClick={() => onAction('review', application)}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              <Clock size={13} /> Mark under review
            </button>
          )}
          {status !== 'shortlisted' && status !== 'invited' && (
            <button
              onClick={() => onAction('shortlist', application)}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              <CheckCircle2 size={13} /> Shortlist
            </button>
          )}
          {status !== 'invited' && (
            <button
              onClick={() => onAction('invite', application)}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition disabled:opacity-60"
            >
              <Sparkles size={13} /> Invite candidate
            </button>
          )}
          <button
            onClick={() => onAction('reject', application)}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-100 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 ml-auto"
          >
            <XCircle size={13} /> Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default function EmployerApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { type, application }

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getApplicantsForJob(jobId);
      setApplications(res.data ?? []);
    } catch (err) {
      setError(err.message || 'Unable to load applicants.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplicants(); }, [jobId]);

  const runAction = async (type, application) => {
    setActionLoading(application._id);
    try {
      const actionMap = {
        review: markUnderReview,
        shortlist: shortlistCandidate,
        invite: inviteCandidate,
        reject: rejectCandidate,
      };
      const res = await actionMap[type](application._id);
      setApplications((prev) =>
        prev.map((a) => (a._id === application._id ? { ...a, ...res.data } : a))
      );
    } catch (err) {
      setError(err.message || 'Action failed. Please try again.');
    } finally {
      setActionLoading(null);
      setPendingAction(null);
    }
  };

  const handleAction = (type, application) => {
    // Invite and reject are meaningful/irreversible-ish actions — confirm first
    if (type === 'invite' || type === 'reject') {
      setPendingAction({ type, application });
    } else {
      runAction(type, application);
    }
  };

  const filtered = statusFilter === 'all'
    ? applications
    : applications.filter((a) => a.status === statusFilter);

  const counts = applications.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#f7f8f7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

        <button
          onClick={() => navigate('/employer')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-zinc-900 mb-6"
        >
          <ArrowLeft size={15} /> Back to your jobs
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-950">Applicants</h1>
            <p className="text-sm text-gray-500 mt-1">
              {loading ? 'Loading…' : `${applications.length} ${applications.length === 1 ? 'person has' : 'people have'} applied`}
            </p>
          </div>
          <button
            onClick={fetchApplicants}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm font-semibold text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 disabled:opacity-50 self-start"
          >
            <RefreshW size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Status filter pills */}
        {!loading && applications.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            {['all', 'applied', 'under_review', 'shortlisted', 'invited', 'rejected'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                  statusFilter === s
                    ? 'bg-zinc-950 text-white border-zinc-950'
                    : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                }`}
              >
                {s === 'all' ? `All (${applications.length})` : `${STATUS_CFG[s]?.label} (${counts[s] || 0})`}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 mb-5">
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-white border border-gray-100 rounded-2xl p-5">
                <div className="flex gap-4">
                  <div className="h-11 w-11 rounded-xl bg-gray-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 bg-gray-100 rounded" />
                    <div className="h-3 w-1/2 bg-gray-100 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Users size={40} className="mx-auto mb-3 text-gray-300" />
            <p className="text-base font-semibold text-gray-500">
              {applications.length === 0 ? 'No applicants yet' : 'No applicants match this filter'}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {applications.length === 0 && 'Check back once candidates start applying.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((application) => (
              <ApplicantCard
                key={application._id}
                application={application}
                onAction={handleAction}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}
      </div>

      {pendingAction && (
        <ConfirmModal
          title={pendingAction.type === 'invite' ? 'Invite this candidate?' : 'Reject this application?'}
          description={
            pendingAction.type === 'invite'
              ? 'This reveals their contact info to you and notifies the candidate that they\'ve moved forward.'
              : 'The candidate will be notified. This won\'t delete their application, but they can no longer be invited unless you reconsider your process.'
          }
          confirmLabel={pendingAction.type === 'invite' ? 'Invite candidate' : 'Reject candidate'}
          tone={pendingAction.type === 'invite' ? 'emerald' : 'red'}
          loading={actionLoading === pendingAction.application._id}
          onConfirm={() => runAction(pendingAction.type, pendingAction.application)}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}