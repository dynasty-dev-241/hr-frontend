
import React, { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Receipt,
  ArrowDownToLine,
  AlertCircle,
} from "lucide-react";

import { getSubscriptionTransactions } from "../../api/subscriptions";
import { getEmployerVerificationPaymentHistory } from "../../api/payments";

const PAGE_SIZE = 25;

const formatMoney = (amount, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusStyles = {
  paid: "bg-green-50 text-green-700",
  initiated: "bg-blue-50 text-blue-700",
  pending: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-700",
  expired: "bg-gray-100 text-gray-600",
  duplicate: "bg-purple-50 text-purple-700",
  refunded: "bg-orange-50 text-orange-700",
};

const formatStatus = (status = "unknown") =>
  status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const normalizeSubscriptionTransaction = (transaction) => ({
  id: `subscription-${transaction.reference}`,
  reference: transaction.reference,
  amount: transaction.amount,
  currency: transaction.currency,
  status: transaction.status,
  createdAt: transaction.createdAt,
  category: "Subscription",
  description: [
    transaction.planSnapshot?.name,
    transaction.transactionType?.replace(/_/g, " "),
  ]
    .filter(Boolean)
    .join(" · "),
  paidAt: transaction.paidAt,
  failureMessage: transaction.failureMessage,
});

const normalizeEmployerPayment = (payment) => ({
  id: `employer-${payment.reference}`,
  reference: payment.reference,
  amount: payment.amount,
  currency: payment.currency,
  status: payment.status,
  createdAt: payment.createdAt,
  category: "Employer verification",
  description: "Employer verification fee",
  paidAt: payment.paidAt,
});

export default function PaymentsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [partialError, setPartialError] = useState("");

  const [nextSubscriptionPage, setNextSubscriptionPage] = useState(1);
  const [nextEmployerPage, setNextEmployerPage] = useState(1);

  const [hasMoreSubscriptions, setHasMoreSubscriptions] = useState(true);
  const [hasMoreEmployerPayments, setHasMoreEmployerPayments] =
    useState(true);

  const loadRecords = useCallback(
    async ({ append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError("");
        setPartialError("");
        setRecords([]);
      }

      const subscriptionPage = append ? nextSubscriptionPage : 1;
      const employerPage = append ? nextEmployerPage : 1;

      const requests = await Promise.allSettled([
        !append || hasMoreSubscriptions
          ? getSubscriptionTransactions({
              page: subscriptionPage,
              limit: PAGE_SIZE,
            })
          : Promise.resolve(null),

        !append || hasMoreEmployerPayments
          ? getEmployerVerificationPaymentHistory({
              page: employerPage,
              limit: PAGE_SIZE,
            })
          : Promise.resolve(null),
      ]);

      const [subscriptionResult, employerResult] = requests;

      const failures = [];

      let newRecords = [];

      if (subscriptionResult.status === "fulfilled") {
        const result = subscriptionResult.value;

        if (result) {
          const transactions = result.transactions || [];

          newRecords.push(
            ...transactions.map(normalizeSubscriptionTransaction)
          );

          const pagination = result.pagination || {};

          setHasMoreSubscriptions(
            pagination.page < pagination.totalPages
          );

          setNextSubscriptionPage(subscriptionPage + 1);
        }
      } else {
        failures.push("Subscription transactions");
        setHasMoreSubscriptions(false);
      }

      if (employerResult.status === "fulfilled") {
        const result = employerResult.value;

        if (result) {
          const payments = result.payments || [];

          newRecords.push(...payments.map(normalizeEmployerPayment));

          const pagination = result.pagination || {};

          setHasMoreEmployerPayments(
            pagination.page < pagination.totalPages
          );

          setNextEmployerPage(employerPage + 1);
        }
      } else {
        failures.push("Employer-verification payments");
        setHasMoreEmployerPayments(false);
      }

      if (failures.length === 2) {
        setError("Unable to retrieve your payment history. Please try again.");
      } else if (failures.length > 0) {
        setPartialError(
          `Could not load ${failures.join(" and ")}. The available records are still displayed.`
        );
      }

      setRecords((previous) => {
        const combined = append
          ? [...previous, ...newRecords]
          : newRecords;

        return combined.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );
      });

      setLoading(false);
      setLoadingMore(false);
    },
    [
      nextSubscriptionPage,
      nextEmployerPage,
      hasMoreSubscriptions,
      hasMoreEmployerPayments,
    ]
  );

  useEffect(() => {
    loadRecords();
  }, []);

  const hasMore = hasMoreSubscriptions || hasMoreEmployerPayments;

  const paidTotal = records
    .filter((record) => record.status === "paid")
    .reduce((total, record) => {
      if (record.currency !== "NGN") return total;
      return total + Number(record.amount || 0);
    }, 0);

  const paidCount = records.filter(
    (record) => record.status === "paid"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={26} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payments
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your subscription and employer-verification payment history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadRecords()}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => loadRecords()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {partialError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {partialError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Successful payments loaded
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {paidCount}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2.5 text-green-600">
              <Receipt size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Successful NGN payments loaded
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {formatMoney(paidTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-bold text-gray-900">Transaction history</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your payment attempts from all supported payment categories.
          </p>
        </div>

        {records.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Receipt className="mx-auto text-gray-300" size={38} />
            <h3 className="mt-3 font-semibold text-gray-800">
              No payment records found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your transactions will appear here when you make a payment.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Transaction</th>
                    <th className="px-5 py-4 font-semibold">Reference</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {record.category}
                        </p>
                        <p className="mt-1 text-xs capitalize text-gray-500">
                          {record.description}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-gray-600">
                          {record.reference}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {formatMoney(record.amount, record.currency)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            statusStyles[record.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {formatStatus(record.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(record.createdAt)}
                        {record.paidAt && (
                          <p className="mt-1 text-xs text-green-700">
                            Paid {formatDate(record.paidAt)}
                          </p>
                        )}
                        {record.failureMessage && (
                          <p className="mt-1 max-w-[220px] text-xs text-red-600">
                            {record.failureMessage}
                          </p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasMore && (
              <div className="border-t border-gray-100 p-5 text-center">
                <button
                  type="button"
                  onClick={() => loadRecords({ append: true })}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                >
                  {loadingMore ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    <ArrowDownToLine size={15} />
                  )}
                  {loadingMore ? "Loading..." : "Load more transactions"}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}