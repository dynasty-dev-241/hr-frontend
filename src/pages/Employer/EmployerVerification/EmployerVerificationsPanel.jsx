// src/pages/admin/EmployerVerificationsPanel.jsx
import { useEffect, useState } from "react";
import {
  useEmployerVerificationList,
  useReviewVerification,
} from "../../../hooks/useAdminEmployerVerifications.jsx";
import { fetchDocumentBlobUrl } from "../../../services/EmployerVerification.admin.service.js";

const TABS = ["pending", "approved", "rejected"];

const ID_TYPE_LABELS = {
  national_id: "National ID card",
  nin_slip: "NIN slip",
  passport: "International passport",
  drivers_license: "Driver's license",
  voters_card: "Voter's card",
  other: "Other ID",
};

const CATEGORY_LABELS = {
  general: "General roles",
  driver: "Drivers",
  domestic_staff: "Domestic staff",
  security: "Security",
  home_tutor: "Home tutors",
  caregiver: "Caregivers",
  other_in_person: "Other in-person work",
};

const DOC_LABELS = {
  idFront: "ID, front",
  idBack: "ID, back",
  selfie: "Selfie",
  proofOfAddress: "Proof of address",
};

const REASON_PRESETS = [
  "The photo is blurry or too dark to read.",
  "The name on the ID does not match the account name.",
  "The address is not readable or not shown.",
  "The ID appears to be expired.",
  "The selfie does not match the photo on the ID.",
  "Proof of address is required for the selected job types.",
];

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  rejected: "bg-red-50 text-red-800",
};

// ─── helpers ────────────────────────────────────────────────────────────────

const tokens = (s) =>
  (s || "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

// True when every word of the shorter name appears in the longer one.
function namesOverlap(a, b) {
  const A = tokens(a);
  const B = tokens(b);
  if (!A.length || !B.length) return false;
  const [small, big] = A.length <= B.length ? [A, B] : [B, A];
  return small.every((t) => big.includes(t));
}

const fmt = (d) => (d ? new Date(d).toLocaleString() : "—");

function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p>{error.message}</p>
      {error.status !== 429 && onRetry && (
        <button onClick={onRetry} className="mt-2 font-medium underline hover:no-underline">
          Try again
        </button>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || ""}`}>
      {status}
    </span>
  );
}

// ─── private document image ────────────────────────────────────────────────

function DocImage({ verificationId, docKey }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    let objectUrl = null;
    fetchDocumentBlobUrl(verificationId, docKey)
      .then((u) => {
        objectUrl = u;
        if (alive) setUrl(u);
        else URL.revokeObjectURL(u);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [verificationId, docKey]);

  return (
    <figure>
      <div className="flex h-44 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
        {failed ? (
          <span className="px-3 text-center text-xs text-red-700">Could not load this image.</span>
        ) : !url ? (
          <span className="h-full w-full animate-pulse bg-slate-100" />
        ) : (
          <a href={url} target="_blank" rel="noreferrer" title="Open full size">
            <img src={url} alt={DOC_LABELS[docKey]} className="h-44 w-full object-contain" />
          </a>
        )}
      </div>
      <figcaption className="mt-1 text-xs text-slate-500">{DOC_LABELS[docKey]}</figcaption>
    </figure>
  );
}

// ─── review modal ───────────────────────────────────────────────────────────

function ReviewModal({ item, onClose, onDone }) {
  const { approve, reject, pending } = useReviewVerification();
  const [mode, setMode] = useState(null); // null | "approve" | "reject"
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !pending && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, pending]);

  const accountName = item.user?.fullName;
  const nameOk = namesOverlap(accountName, item.fullNameOnId);
  const docKeys = Object.keys(DOC_LABELS).filter((k) => item.documents?.[k]);
  const isPending = item.status === "pending";

  const submit = async () => {
    setError(null);
    const { ok, error: err } =
      mode === "approve" ? await approve(item.id) : await reject(item.id, reason.trim());
    if (ok) onDone(mode === "approve" ? "Approved. The employer role was granted." : "Rejected. The user was notified.");
    else setError(err);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4"
      onClick={() => !pending && onClose()}
    >
      <div
        className="my-8 w-full max-w-3xl rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 p-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{accountName || "Unknown user"}</h3>
            <p className="text-sm text-slate-500">{item.user?.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={item.status} />
            <button
              onClick={onClose}
              disabled={pending}
              className="text-sm text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>
        </div>

        <div className="space-y-6 p-5">
          {/* Details */}
          <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Name on ID</dt>
              <dd className="mt-0.5 text-slate-900">{item.fullNameOnId}</dd>
              <dd className={`mt-0.5 text-xs ${nameOk ? "text-emerald-700" : "text-amber-700"}`}>
                {nameOk
                  ? "Matches the account name."
                  : `Differs from the account name (${accountName || "unknown"}). Check carefully.`}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Address given</dt>
              <dd className="mt-0.5 text-slate-900">{item.addressOnId}</dd>
            </div>
            <div>
              <dt className="text-slate-500">ID type</dt>
              <dd className="mt-0.5 text-slate-900">
                {ID_TYPE_LABELS[item.idType] || item.idType}
                {item.idNumberLast4 ? ` · ends ${item.idNumberLast4}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Hiring for</dt>
              <dd className="mt-0.5 flex flex-wrap gap-1.5">
                {(item.intendedCategories?.length ? item.intendedCategories : ["general"]).map((c) => (
                  <span key={c} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                    {CATEGORY_LABELS[c] || c}
                  </span>
                ))}
                {item.highRisk && (
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Stricter check
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Submitted</dt>
              <dd className="mt-0.5 text-slate-900">{fmt(item.createdAt)}</dd>
            </div>
            {!isPending && (
              <div>
                <dt className="text-slate-500">Reviewed</dt>
                <dd className="mt-0.5 text-slate-900">{fmt(item.reviewedAt)}</dd>
              </div>
            )}
            {item.rejectionReason && (
              <div className="sm:col-span-2">
                <dt className="text-slate-500">Rejection reason</dt>
                <dd className="mt-0.5 text-slate-900">{item.rejectionReason}</dd>
              </div>
            )}
          </dl>

          {/* Documents */}
          <div>
            <h4 className="mb-2 text-sm font-medium text-slate-900">Documents</h4>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {docKeys.map((k) => (
                <DocImage key={k} verificationId={item.id} docKey={k} />
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Compare the face on the ID with the selfie, and check that the name and address are
              readable. Click an image to open it full size.
            </p>
          </div>

          {/* Actions */}
          {isPending && (
            <div className="border-t border-slate-200 pt-5">
              {!mode && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setMode("approve")}
                    className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => setMode("reject")}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Reject
                  </button>
                </div>
              )}

              {mode === "approve" && (
                <div className="space-y-3">
                  <p className="text-sm text-slate-700">
                    This gives {accountName || "the user"} the employer role right away and sends them
                    an email.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={submit}
                      disabled={pending}
                      className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40"
                    >
                      {pending ? "Approving…" : "Confirm approval"}
                    </button>
                    <button
                      onClick={() => setMode(null)}
                      disabled={pending}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}

              {mode === "reject" && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-sm text-slate-700">Reason (sent to the user)</span>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      maxLength={500}
                      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                                 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {REASON_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setReason((r) => (r ? `${r.trim()} ${p}` : p))}
                        className="rounded-full border border-slate-300 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={submit}
                      disabled={pending || reason.trim().length < 5}
                      className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {pending ? "Rejecting…" : "Confirm rejection"}
                    </button>
                    <button
                      onClick={() => setMode(null)}
                      disabled={pending}
                      className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="mt-3">
                  <ErrorNote error={error} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── panel ──────────────────────────────────────────────────────────────────

export default function EmployerVerificationsPanel() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState(null);
  const limit = 20;

  const { data, loading, error, refetch } = useEmployerVerificationList({ status, page, limit });
  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / limit));

  const switchTab = (t) => {
    setStatus(t);
    setPage(1);
    setNotice(null);
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Employer verifications</h2>
          <p className="text-sm text-slate-500">
            Review ID documents before a user can post jobs. Sensitive job types appear first.
          </p>
        </div>
        <div className="flex gap-1 rounded-md border border-slate-200 p-0.5">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              className={`rounded px-3 py-1.5 text-sm capitalize ${
                status === t ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {notice && <p className="mb-3 text-sm text-emerald-700">{notice}</p>}

        {error ? (
          <ErrorNote error={error} onRetry={refetch} />
        ) : loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-500">No {status} requests.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="pb-2 pr-4 font-medium">User</th>
                  <th className="pb-2 pr-4 font-medium">ID type</th>
                  <th className="pb-2 pr-4 font-medium">Submitted</th>
                  <th className="pb-2 pr-4 font-medium">Flags</th>
                  <th className="pb-2 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-3 pr-4">
                      <p className="text-slate-900">{it.user?.fullName || "Unknown"}</p>
                      <p className="text-xs text-slate-500">{it.user?.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {ID_TYPE_LABELS[it.idType] || it.idType}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-slate-500">
                      {fmt(it.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      {it.highRisk ? (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                          Stricter check
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setSelected(it)}
                        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
                      >
                        {it.status === "pending" ? "Review" : "View"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && !error && (
          <div className="mt-4 flex items-center gap-3">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pages} · {total} total
            </span>
            <button
              disabled={page >= pages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selected && (
        <ReviewModal
          item={selected}
          onClose={() => setSelected(null)}
          onDone={(msg) => {
            setSelected(null);
            setNotice(msg);
            refetch();
          }}
        />
      )}
    </section>
  );
}