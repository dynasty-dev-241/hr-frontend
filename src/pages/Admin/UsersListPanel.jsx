// src/pages/admin/UsersListPanel.jsx
import { useEffect, useState } from "react";
import {
  useUsersList,
  useSuspendUser,
  usePromoteUser,
  useDemoteUser,
} from "../../hooks/useAdmin";

// Small local copy of the error note used elsewhere on the dashboard — worth
// extracting to a shared components file once you have a third user of it.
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

/** Debounce a value — used so search doesn't fire a request per keystroke. */
function useDebounced(value, delayMs) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function RoleBadges({ roles = [] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {roles.map((r) => (
        <span
          key={r}
          className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
        >
          {r}
        </span>
      ))}
    </div>
  );
}

export default function UsersListPanel({ isSuperAdmin }) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [suspendedFilter, setSuspendedFilter] = useState("");
  const search = useDebounced(searchInput, 400);

  // Any filter change should snap back to page 1 — staying on page 4 of a
  // filter that now has 2 results shows an empty page for no obvious reason.
  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, suspendedFilter]);

  const { data, loading, error, refetch } = useUsersList({
    page,
    limit: 20,
    search,
    role: roleFilter,
    isSuspended: suspendedFilter,
  });

  const suspend = useSuspendUser();
  const promote = usePromoteUser();
  const demote = useDemoteUser();

  const [actingOn, setActingOn] = useState(null); // userId currently mid-action
  const [rowNotice, setRowNotice] = useState(null); // { userId, tone, text }

  const users = data?.users ?? [];
  const pagination = data?.pagination;

  const runAction = async (userId, label, mutation, args) => {
    setActingOn(userId);
    setRowNotice(null);
    const { ok, error: err } = await mutation.run(args);
    setRowNotice({
      userId,
      tone: ok ? "ok" : "bad",
      text: ok ? label : err.message,
    });
    setActingOn(null);
    if (ok) refetch();
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-900">All users</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email…"
            className="min-w-[200px] flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm
                       focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            <option value="job_seeker">Job seeker</option>
            <option value="employer">Employer</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super admin</option>
          </select>
          <select
            value={suspendedFilter}
            onChange={(e) => setSuspendedFilter(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Any status</option>
            <option value="false">Active</option>
            <option value="true">Suspended</option>
          </select>
        </div>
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
        ) : users.length === 0 ? (
          <p className="text-sm text-slate-500">No users match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="pb-2 pr-4 font-medium">User</th>
                  <th className="pb-2 pr-4 font-medium">Roles</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const busy = actingOn === u._id;
                  const notice = rowNotice?.userId === u._id ? rowNotice : null;
                  const targetIsSuperAdmin = (u.roles ?? []).includes("super_admin");

                  return (
                    <tr key={u._id}>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900">
                          {u.fullName || "—"}
                        </div>
                        {/* <div className="text-slate-500 w-full">
                          <span className="w-4">{u.email}</span> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                          <span>{u._id}</span>
                        </div> */}
                        <div className="grid grid-cols-2 gap-4 items-center border-b border-slate-100 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
                          <span className="truncate font-medium text-slate-800">{u.email}</span>
                          <span className="font-mono text-xs text-slate-400">{u._id}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <RoleBadges roles={u.roles} />
                      </td>
                      <td className="py-3 pr-4">
                        {u.isSuspended ? (
                          <span className="text-red-700">Suspended</span>
                        ) : (
                          <span className="text-emerald-700">Active</span>
                        )}
                      </td>
                      <td className="py-3">
                        {targetIsSuperAdmin ? (
                          <span className="text-xs text-slate-400">
                            Protected account
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            <button
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  u._id,
                                  u.isSuspended ? "Reactivated" : "Suspended",
                                  suspend,
                                  {
                                    userId: u._id,
                                    isSuspended: !u.isSuspended,
                                    suspensionReason: u.isSuspended
                                      ? ""
                                      : "Suspended via admin dashboard",
                                  }
                                )
                              }
                              className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium
                                         hover:bg-slate-50 disabled:opacity-40"
                            >
                              {u.isSuspended ? "Reactivate" : "Suspend"}
                            </button>

                            {isSuperAdmin && (
                              <button
                                disabled={busy}
                                onClick={() =>
                                  (u.roles ?? []).includes("admin")
                                    ? runAction(u._id, "Admin removed", demote, {
                                      userId: u._id,
                                    })
                                    : runAction(u._id, "Admin granted", promote, {
                                      userId: u._id,
                                      roleToAdd: "admin",
                                    })
                                }
                                className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium
                                           hover:bg-slate-50 disabled:opacity-40"
                              >
                                {(u.roles ?? []).includes("admin")
                                  ? "Remove admin"
                                  : "Make admin"}
                              </button>
                            )}
                          </div>
                        )}
                        {notice && (
                          <p
                            className={`mt-1 text-xs ${notice.tone === "ok" ? "text-emerald-700" : "text-red-700"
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
              Page {page} of {pagination.totalPages} · {pagination.total} users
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