// src/pages/admin/JobsListPanel.jsx
import { useMemo, useState } from "react";
import { useAllJobs, useModerateJob, MODERATION_STATUSES } from "../../hooks/useAdmin.js";

function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  const isRateLimited = error.status === 429;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p>{error.message}</p>
      {!isRateLimited && onRetry && (
        <button onClick={onRetry} className="mt-2 font-medium underline hover:no-underline">
          Try again
        </button>
      )}
    </div>
  );
}

const STATUS_COLORS = {
  approved: "text-emerald-700",
  rejected: "text-red-700",
  flagged: "text-amber-700",
  pending: "text-slate-500",
};

const PAGE_SIZE = 20;

export default function JobsListPanel() {
  const { data, loading, error, refetch } = useAllJobs();
  const moderate = useModerateJob();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [reason, setReason] = useState("");
  const [actingOn, setActingOn] = useState(null);
  const [rowNotice, setRowNotice] = useState(null);

  // /admin/jobs has no server-side search/filter/pagination — done here
  // against the full list instead. Fine at current volume; move server-side
  // once job counts grow (see getAdminModerationQueue for the pattern —
  // it already supports status + pagination server-side).
  const filtered = useMemo(() => {
    const jobs = data ?? [];
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = !statusFilter || job.moderationStatus === statusFilter;
      const matchesSearch =
        !q ||
        job.title?.toLowerCase().includes(q) ||
        job.company_name?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [data, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeStatus = async (job, moderationStatus) => {
    setActingOn(job._id);
    setRowNotice(null);
    const { ok, error: err } = await moderate.run({
      jobId: job._id,
      moderationStatus,
      moderationReason: reason,
    });
    setRowNotice({
      jobId: job._id,
      tone: ok ? "ok" : "bad",
      text: ok ? `Status set to ${moderationStatus}.` : err.message,
    });
    setActingOn(null);
    if (ok) refetch();
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">All jobs</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search title or company…"
            className="min-w-[200px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm
                       focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {MODERATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Moderation reason (applied to the next status change you make below)"
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                     focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
        />
      </div>

      <div className="p-5">
        {error ? (
          <ErrorNote error={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <p className="text-sm text-slate-500">No jobs match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="pb-2 pr-4 font-medium">Job</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Change status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageItems.map((job) => {
                  const busy = actingOn === job._id;
                  const notice = rowNotice?.jobId === job._id ? rowNotice : null;
                  return (
                    <tr key={job._id}>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900">{job.title}</div>
                        <div className="text-slate-500">
                          {job.company_name} · {job.location}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={STATUS_COLORS[job.moderationStatus] ?? "text-slate-500"}>
                          {job.moderationStatus}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          disabled={busy}
                          value=""
                          onChange={(e) => {
                            if (e.target.value) changeStatus(job, e.target.value);
                          }}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs disabled:opacity-40"
                        >
                          <option value="">Set status…</option>
                          {MODERATION_STATUSES.filter((s) => s !== job.moderationStatus).map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                        {notice && (
                          <p
                            className={`mt-1 text-xs ${
                              notice.tone === "ok" ? "text-emerald-700" : "text-red-700"
                            }`}
                          >
                            {notice.text}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && !error && (
          <div className="mt-4 flex items-center gap-3">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {totalPages} · {filtered.length} jobs
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}