// src/pages/admin/CvsListPanel.jsx
//
// Field names here are guesses (getAllCVsForAdmin does `Cv.find()` with no
// populate, so `userId`/`user` on each CV is a raw ObjectId, not a name).
// This renders defensively — whatever fields exist show up, nothing crashes
// on a missing one — but paste cv.model.js and I'll build the real columns
// (owner name/email via populate, title, template, download link) instead
// of this generic version.
import { useMemo, useState } from "react";
import { useAllCvs } from "../../hooks/useAdmin";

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

const PAGE_SIZE = 20;

export default function CvsListPanel() {
  const { data, loading, error, refetch } = useAllCvs();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  const cvs = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cvs;
    return cvs.filter((cv) =>
      JSON.stringify(cv).toLowerCase().includes(q)
    );
  }, [cvs, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Best-effort owner reference — could be `userId`, `user`, or `owner`
  // depending on the actual schema. Falls back gracefully if none match.
  const ownerRef = (cv) => cv.userId || cv.user || cv.owner || null;

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">All CVs</h2>
        <p className="mt-1 text-xs text-slate-500">
          Read-only — no CV moderation endpoint exists on the backend yet.
        </p>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search…"
          className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                     focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
        />
      </div>

      <div className="p-5">
        {error ? (
          <ErrorNote error={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <p className="text-sm text-slate-500">No CVs match this search.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pageItems.map((cv) => {
              const id = cv._id;
              const expanded = expandedId === id;
              return (
                <li key={id} className="py-3">
                  <button
                    onClick={() => setExpandedId(expanded ? null : id)}
                    className="flex w-full items-center justify-between text-left text-sm"
                  >
                    <span>
                      <span className="font-medium text-slate-900">
                        {cv.title || cv.fileName || `CV ${id?.slice(-6)}`}
                      </span>
                      <span className="ml-2 text-slate-500">
                        owner: {ownerRef(cv) ?? "unknown"}
                      </span>
                    </span>
                    <span className="text-slate-400">
                      {expanded ? "Hide" : "Details"}
                    </span>
                  </button>
                  {expanded && (
                    <pre className="mt-2 max-h-64 overflow-auto rounded bg-slate-50 p-3 text-xs text-slate-700">
                      {JSON.stringify(cv, null, 2)}
                    </pre>
                  )}
                </li>
              );
            })}
          </ul>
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
              Page {page} of {totalPages} · {filtered.length} CVs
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