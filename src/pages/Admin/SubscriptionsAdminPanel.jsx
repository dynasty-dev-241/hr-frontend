
import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  Eye,
} from "lucide-react";

import {
  getAdminSubscriptions,
  getAdminSubscription,
} from "../../services/admin.service";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  "all",
  "pending",
  "active",
  "past_due",
  "canceled",
  "expired",
];

const formatDate = (value, includeTime = false) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime
      ? { hour: "2-digit", minute: "2-digit" }
      : {}),
  });
};

const formatMoney = (amountKobo, currency = "NGN") => {
  const amount = Number(amountKobo || 0) / 100;

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-NG")}`;
  }
};

const getStatusClasses = (status) => {
  const classes = {
    active: "bg-green-100 text-green-700",
    pending: "bg-blue-100 text-blue-700",
    past_due: "bg-amber-100 text-amber-700",
    canceled: "bg-gray-100 text-gray-700",
    expired: "bg-red-100 text-red-700",
  };

  return classes[status] || "bg-gray-100 text-gray-700";
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
      getStatusClasses(status)
    }`}
  >
    {(status || "unknown").replace(/_/g, " ")}
  </span>
);

const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p className="mt-1 break-words text-sm font-semibold text-gray-900">
      {value || "—"}
    </p>
  </div>
);

function SubscriptionDetails({ subscriptionId, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminSubscription(subscriptionId);
      setData(result);
    } catch (err) {
      setError(err.message || "Unable to load subscription details.");
    } finally {
      setLoading(false);
    }
  }, [subscriptionId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={24} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to subscriptions
        </button>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const subscription = data?.subscription;
  const transactions = data?.transactions || [];
  const user = subscription?.user;
  const plan = subscription?.plan;
  const snapshot = subscription?.planSnapshot || {};

  if (!subscription) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to subscriptions
        </button>
        <p className="text-sm text-gray-500">
          Subscription details are unavailable.
        </p>
      </div>
    );
  }

  const currency = snapshot.currency || plan?.currency || "NGN";

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft size={16} />
        Back to subscriptions
      </button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Subscription details
          </h2>
          <p className="mt-1 break-all text-xs text-gray-500">
            ID: {subscription._id}
          </p>
        </div>

        <StatusBadge status={subscription.status} />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 font-semibold text-gray-900">
          Subscriber information
        </h3>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem label="Full name" value={user?.fullName} />
          <DetailItem label="Email" value={user?.email} />
          <DetailItem label="Phone number" value={user?.phoneNumber} />
          <DetailItem
            label="Account roles"
            value={user?.roles?.join(", ")}
          />
          <DetailItem
            label="Account verified"
            value={user?.verified ? "Yes" : "No"}
          />
          <DetailItem
            label="Account suspended"
            value={user?.isSuspended ? "Yes" : "No"}
          />
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 font-semibold text-gray-900">
          Plan and billing
        </h3>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="Current plan"
            value={plan?.name || snapshot.name}
          />
          <DetailItem
            label="Plan slug"
            value={plan?.slug || snapshot.slug}
          />
          <DetailItem
            label="Billing amount"
            value={
              snapshot.amountKobo != null
                ? formatMoney(snapshot.amountKobo, currency)
                : "—"
            }
          />
          <DetailItem
            label="Billing interval"
            value={
              snapshot.intervalUnit
                ? `${snapshot.intervalCount || 1} ${snapshot.intervalUnit}${
                    Number(snapshot.intervalCount || 1) > 1 ? "s" : ""
                  }`
                : "—"
            }
          />
          <DetailItem
            label="Current period started"
            value={formatDate(subscription.currentPeriodStart)}
          />
          <DetailItem
            label="Current period ends"
            value={formatDate(subscription.currentPeriodEnd)}
          />
          <DetailItem
            label="Next billing date"
            value={formatDate(subscription.nextBillingAt)}
          />
          <DetailItem
            label="Auto-renew enabled"
            value={subscription.autoRenew ? "Yes" : "No"}
          />
          <DetailItem
            label="Cancellation scheduled"
            value={subscription.cancelAtPeriodEnd ? "Yes" : "No"}
          />
          <DetailItem
            label="Canceled at"
            value={formatDate(subscription.canceledAt)}
          />
          <DetailItem
            label="Grace period ends"
            value={formatDate(subscription.gracePeriodEndsAt)}
          />
          <DetailItem
            label="Renewal attempts"
            value={subscription.renewalAttempts ?? 0}
          />
          <DetailItem
            label="Last successful renewal"
            value={formatDate(subscription.lastRenewalAt)}
          />
          <DetailItem
            label="Payment provider"
            value={subscription.paymentProvider}
          />
          <DetailItem
            label="Subscription created"
            value={formatDate(subscription.createdAt, true)}
          />
        </div>
      </section>

      {snapshot.entitlements &&
        Object.keys(snapshot.entitlements).length > 0 && (
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="mb-4 font-semibold text-gray-900">
              Entitlement snapshot
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(snapshot.entitlements).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-lg bg-gray-50 p-3 text-sm"
                >
                  <p className="font-medium text-gray-700">
                    {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 break-words text-gray-600">
                    {typeof value === "object" && value !== null
                      ? JSON.stringify(value)
                      : String(value)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900">
              Transaction history
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {transactions.length} transaction
              {transactions.length === 1 ? "" : "s"} recorded
            </p>
          </div>
        </div>

        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No transactions found for this subscription.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500">
                  <th className="px-3 py-3 font-medium">Reference</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Amount</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Billing period</th>
                  <th className="px-3 py-3 font-medium">Paid at</th>
                  <th className="px-3 py-3 font-medium">Created</th>
                </tr>
              </thead>

              <tbody>
                {transactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="px-3 py-3">
                      <span className="font-medium text-gray-800">
                        {transaction.reference}
                      </span>
                      {transaction.providerReference && (
                        <p className="mt-1 text-xs text-gray-400">
                          Provider: {transaction.providerReference}
                        </p>
                      )}
                    </td>

                    <td className="px-3 py-3 capitalize">
                      {(transaction.transactionType || "—").replace(
                        /_/g,
                        " "
                      )}
                    </td>

                    <td className="px-3 py-3 font-medium">
                      {formatMoney(
                        transaction.amountKobo,
                        transaction.currency || currency
                      )}
                    </td>

                    <td className="px-3 py-3">
                      <StatusBadge status={transaction.status} />
                    </td>

                    <td className="px-3 py-3 text-gray-600">
                      {formatDate(transaction.billingPeriodStart)}
                      <span className="mx-1">–</span>
                      {formatDate(transaction.billingPeriodEnd)}
                    </td>

                    <td className="px-3 py-3 text-gray-600">
                      {formatDate(transaction.paidAt, true)}
                    </td>

                    <td className="px-3 py-3 text-gray-600">
                      {formatDate(transaction.createdAt, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function SubscriptionsAdminPanel() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedSubscriptionId, setSelectedSubscriptionId] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminSubscriptions({
        page: String(page),
        limit: String(PAGE_SIZE),
        ...(search ? { search } : {}),
        ...(status !== "all" ? { status } : {}),
      });

      setSubscriptions(result?.subscriptions || []);
      setPagination(
        result?.pagination || {
          total: 0,
          page,
          limit: PAGE_SIZE,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    if (!selectedSubscriptionId) {
      loadSubscriptions();
    }
  }, [loadSubscriptions, selectedSubscriptionId]);

  if (selectedSubscriptionId) {
    return (
      <SubscriptionDetails
        subscriptionId={selectedSubscriptionId}
        onBack={() => setSelectedSubscriptionId(null)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          User subscriptions
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          View subscriber accounts, subscription status and payment history.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by subscriber name or email..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option === "all"
                ? "All statuses"
                : option.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadSubscriptions}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
          <p className="text-sm font-medium text-gray-700">
            {pagination.total.toLocaleString("en-NG")} subscription
            {pagination.total === 1 ? "" : "s"} found
          </p>

          <p className="text-xs text-gray-500">
            Page {pagination.page || page} of {pagination.totalPages || 1}
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <RefreshCw className="animate-spin text-blue-600" size={24} />
          </div>
        ) : subscriptions.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="font-medium text-gray-700">
              No subscriptions found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                  <th className="px-4 py-3 font-medium">Subscriber</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Period ends</th>
                  <th className="px-4 py-3 font-medium">Auto-renew</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody>
                {subscriptions.map((subscription) => (
                  <tr
                    key={subscription._id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">
                        {subscription.user?.fullName || "Unknown user"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {subscription.user?.email || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">
                        {subscription.plan?.name ||
                          subscription.planSnapshot?.name ||
                          "Unknown plan"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {subscription.planSnapshot?.intervalUnit
                          ? `${subscription.planSnapshot.intervalCount || 1} ${subscription.planSnapshot.intervalUnit}${
                              Number(subscription.planSnapshot.intervalCount || 1) > 1
                                ? "s"
                                : ""
                            }`
                          : "—"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge status={subscription.status} />
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(subscription.currentPeriodEnd)}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {subscription.autoRenew ? "Enabled" : "Disabled"}
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(subscription.createdAt)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSubscriptionId(subscription._id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-xs text-gray-500">
              {pagination.page} / {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() =>
                setPage((current) => current + 1)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}