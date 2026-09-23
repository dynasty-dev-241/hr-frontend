// src/pages/admin/AppealsListPanel.jsx
import { useEffect, useState } from "react";
import { useAppealsList, useReviewAppeal, APPEAL_STATUSES } from "../../hooks/useAdmin";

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
  pending: "text-slate-500",
  under_review: "text-amber-700",
  approved: "text-emerald-700",
  rejected: "text-red-700",
};

export default function AppealsListPanel() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [page, setPage] = useState(1);
  const [adminNotes, setAdminNotes] = useState("");
  const [actingOn, setActingOn] = useState(null);
  const [rowNotice, setRowNotice] = useState(null);

  useEffect(() => setPage(1), [statusFilter]);

  const { data, loading, error, refetch } = useAppealsList({
    page,
    limit: 20,
    status: statusFilter,
  });
  const review = useReviewAppeal();

  const appeals = data?.appeals ?? [];
  const pagination = data?.pagination;

  const act = async (appeal, status) => {
    if (!adminNotes.trim()) {
      setRowNotice({ appealId: appeal._id, tone: "bad", text: "Add admin notes first — the backend requires them." });
      return;
    }
    setActingOn(appeal._id);
    setRowNotice(null);
    const { ok, error: err } = await review.run({
      appealId: appeal._id,
      status,
      adminNotes,
    });
    setRowNotice({
      appealId: appeal._id,
      tone: ok ? "ok" : "bad",
      text: ok ? `Marked ${status}.` : err.message,
    });
    setActingOn(null);
    if (ok) refetch();
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">Suspension appeals</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {APPEAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
            <option value="all">all</option>
          </select>
        </div>

        <input
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          placeholder="Admin notes (required — applied to the next action you take below)"
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                     focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
        />
      </div>

      <div className="p-5">
        {error ? (
          <ErrorNote error={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : appeals.length === 0 ? (
          <p className="text-sm text-slate-500">
            No appeals with this status.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {appeals.map((appeal) => {
              const busy = actingOn === appeal._id;
              const notice = rowNotice?.appealId === appeal._id ? rowNotice : null;
              const finalized = appeal.status === "approved" || appeal.status === "rejected";
              const user = appeal.userId; // populated: fullName, email, isSuspended, suspensionReason

              return (
                <li key={appeal._id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-slate-900">
                        {user?.fullName || "Unknown user"}{" "}
                        <span className="font-normal text-slate-500">{user?.email}</span>
                      </div>
                      <div className="mt-1 text-sm text-slate-600">
                        <span className="font-medium">Appeal reason:</span> {appeal.reason}
                      </div>
                      {user?.suspensionReason && (
                        <div className="mt-1 text-sm text-slate-500">
                          <span className="font-medium">Suspended for:</span> {user.suspensionReason}
                        </div>
                      )}
                      {appeal.adminNotes && (
                        <div className="mt-1 text-sm text-slate-500">
                          <span className="font-medium">Previous notes:</span> {appeal.adminNotes}
                        </div>
                      )}
                    </div>
                    <span className={`text-sm font-medium ${STATUS_COLORS[appeal.status] ?? ""}`}>
                      {appeal.status?.replace("_", " ")}
                    </span>
                  </div>

                  {finalized ? (
                    <p className="mt-2 text-xs text-slate-400">
                      This appeal has already been resolved.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        disabled={busy}
                        onClick={() => act(appeal, "approved")}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-emerald-700
                                   hover:bg-emerald-50 disabled:opacity-40"
                      >
                        Approve (unsuspends user)
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => act(appeal, "rejected")}
                        className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-red-700
                                   hover:bg-red-50 disabled:opacity-40"
                      >
                        Reject
                      </button>
                      {appeal.status !== "under_review" && (
                        <button
                          disabled={busy}
                          onClick={() => act(appeal, "under_review")}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium
                                     hover:bg-slate-50 disabled:opacity-40"
                        >
                          Mark under review
                        </button>
                      )}
                    </div>
                  )}

                  {notice && (
                    <p
                      className={`mt-1 text-xs ${
                        notice.tone === "ok" ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {notice.text}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {pagination && pagination.totalPages > 1 && !error && (
          <div className="mt-4 flex items-center gap-3">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pagination.totalPages} · {pagination.total} appeals
            </span>
            <button
              disabled={page >= pagination.totalPages || loading}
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