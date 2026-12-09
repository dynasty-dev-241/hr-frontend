
import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  RefreshCw,
  XCircle,
} from "lucide-react";

import {
  getMySubscription,
  getSubscriptionTransactions,
  renewSubscription,
  cancelSubscription,
} from "../../api/subscriptions";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
};

const formatMoney = (amount, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

// const getBillingInterval = (subscription, transactions) => {
//   const direct =
//     subscription?.intervalUnit ||
//     subscription?.billingInterval ||
//     subscription?.interval;

//   if (typeof direct === "string") {
//     return direct.charAt(0).toUpperCase() + direct.slice(1);
//   }

//   const matchingTransaction = transactions.find(
//     (transaction) =>
//       transaction.status === "paid" &&
//       transaction.billingPeriodStart &&
//       transaction.billingPeriodEnd &&
//       new Date(transaction.billingPeriodStart).getTime() ===
//         new Date(subscription?.currentPeriodStart).getTime()
//   );

//   if (matchingTransaction) {
//     const days =
//       (new Date(matchingTransaction.billingPeriodEnd) -
//         new Date(matchingTransaction.billingPeriodStart)) /
//       (1000 * 60 * 60 * 24);

//     if (days > 300) return "Yearly";
//     if (days > 0) return "Monthly";
//   }

//   return "See billing period";
// };

const getBillingInterval = (subscription, transactions) => {
  const matchingTransaction = transactions.find(
    (transaction) =>
      transaction.status === "paid" &&
      transaction.billingPeriodStart &&
      subscription?.currentPeriodStart &&
      new Date(transaction.billingPeriodStart).getTime() ===
        new Date(subscription.currentPeriodStart).getTime()
  );

  const snapshot =
    matchingTransaction?.planSnapshot ||
    subscription?.planSnapshot;

  if (!snapshot?.intervalUnit) {
    return "See billing period";
  }

  const count = Number(snapshot.intervalCount || 1);
  const unit = snapshot.intervalUnit;

  const labels = {
    day: count === 1 ? "Daily" : `${count} days`,
    week: count === 1 ? "Weekly" : `${count} weeks`,
    month: count === 1 ? "Monthly" : `${count} months`,
    year: count === 1 ? "Yearly" : `${count} years`,
  };

  return labels[unit] || "See billing period";
};

export default function SubscriptionPage() {
  const [data, setData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadSubscription = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [subscriptionResult, transactionResult] = await Promise.all([
        getMySubscription(),
        getSubscriptionTransactions(),
      ]);

      setData(subscriptionResult);
      setTransactions(transactionResult.transactions || []);
    } catch (err) {
      setError(err.message || "Unable to load your subscription.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscription();
  }, [loadSubscription]);

  const subscription = data?.subscription;
  const plan = data?.plan || subscription?.planSnapshot;
  const isPaid = Boolean(data?.isPaid);
  const isCancellationScheduled = Boolean(subscription?.cancelAtPeriodEnd);
  const status = subscription?.status || "free";
  const canCancel = status === "active" && !isCancellationScheduled;
  const canRenew = isPaid && subscription?._id;

  const handleRenew = async () => {
    if (!subscription?._id) return;

    setActionLoading(true);
    setError("");
    setNotice("");

    try {
      const result = await renewSubscription({
        subscriptionId: subscription._id,
        ...(phoneNumber.trim() ? { phoneNumber: phoneNumber.trim() } : {}),
      });

      const transaction = result.transaction;

      if (!transaction?.checkoutUrl || !transaction?.reference) {
        throw new Error("The renewal checkout could not be initialized.");
      }

      sessionStorage.setItem(
        "pendingSubscriptionPayment",
        JSON.stringify({
          reference: transaction.reference,
          planName: plan?.name || "Subscription",
          interval:
            subscription.intervalUnit ||
            subscription.billingInterval ||
            "renewal",
          startedAt: Date.now(),
          transactionType: "renewal",
        })
      );

      window.location.assign(transaction.checkoutUrl);
    } catch (err) {
      setError(err.message || "Unable to start subscription renewal.");
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!subscription?._id) return;

    const confirmed = window.confirm(
      `Cancel your ${plan?.name || "current"} subscription renewal? Your paid access will remain active until ${formatDate(subscription.currentPeriodEnd)}.`
    );

    if (!confirmed) return;

    setActionLoading(true);
    setError("");
    setNotice("");

    try {
      const result = await cancelSubscription({
        subscriptionId: subscription._id,
      });

      setNotice(
        result.message ||
          "Your subscription cancellation has been scheduled."
      );

      await loadSubscription();
    } catch (err) {
      setError(err.message || "Unable to cancel your subscription.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={26} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Subscription
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your HR-Nexus subscription.
          </p>
        </div>

        <Link
          to="/pricing"
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {isPaid ? "Change plan" : "Explore plans"}
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Current plan</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">
              {plan?.name || "Free"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {plan?.description || "Your HR-Nexus account plan."}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
              isPaid
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            <CheckCircle2 size={15} />
            {isPaid ? status.replace("_", " ") : "Free plan"}
          </span>
        </div>

        <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs text-gray-500">Billing interval</p>
            <p className="mt-1 font-semibold text-gray-900">
              {isPaid
                ? getBillingInterval(subscription, transactions)
                : "No paid billing"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Subscription started</p>
            <p className="mt-1 font-semibold text-gray-900">
              {formatDate(subscription?.currentPeriodStart)}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              {isCancellationScheduled ? "Access ends" : "Next billing / expiry"}
            </p>
            <p className="mt-1 font-semibold text-gray-900">
              {formatDate(
                subscription?.currentPeriodEnd ||
                  subscription?.nextBillingAt
              )}
            </p>
          </div>
        </div>

        {subscription?.status === "past_due" && (
          <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            Your renewal is overdue. Your paid benefits remain available during
            the grace period ending {formatDate(subscription.gracePeriodEndsAt)}.
            Please renew before then.
          </div>
        )}

        {isCancellationScheduled && (
          <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            Your subscription will not renew. You can continue using your paid
            benefits until {formatDate(subscription.currentPeriodEnd)}.
          </div>
        )}

        {isPaid && (
          <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={handleRenew}
              disabled={actionLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CreditCard size={16} />
              {actionLoading ? "Please wait..." : "Renew subscription"}
            </button>

            {canCancel && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={actionLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <XCircle size={16} />
                Cancel subscription
              </button>
            )}
          </div>
        )}

        {canRenew && (
          <div className="mt-4 max-w-md">
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Update payment phone number (optional)
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              placeholder="08012345678"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Subscription benefits
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Features included in your current plan.
            </p>
          </div>
          <CalendarDays className="text-gray-400" size={21} />
        </div>

        {plan?.entitlements &&
        Object.keys(plan.entitlements).length > 0 ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {Object.entries(plan.entitlements).map(([key, value]) => (
              <div
                key={key}
                className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-sm"
              >
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-green-600"
                />
                <span className="text-gray-700">
                  <span className="font-medium">
                    {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}:
                  </span>{" "}
                  {typeof value === "boolean"
                    ? value
                      ? "Included"
                      : "Not included"
                    : typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-gray-500">
            No benefit details are currently available.
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <Clock3 className="text-gray-400" size={20} />
          <div>
            <p className="font-semibold text-gray-900">Payment history</p>
            <p className="text-sm text-gray-500">
              Review your subscription transactions.
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/payments"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          View payments
        </Link>
      </div>
    </div>
  );
}