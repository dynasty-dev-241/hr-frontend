
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, AlertCircle, Clock } from "lucide-react";
import { getSubscriptionPaymentStatus } from "../../api/subscriptions";
import { AUTH_CHANGED } from "../../lib/authEvents";

const POLL_INTERVAL = 4000;
const MAX_POLL_DURATION = 5 * 60 * 1000;

export default function SubscriptionPaymentCallback() {
  const [phase, setPhase] = useState("checking");
  const [message, setMessage] = useState(
    "We're confirming your payment with our payment provider."
  );

  useEffect(() => {
    let active = true;
    let timer;
    const startedAt = Date.now();

    const getReference = () => {
      try {
        const pending = JSON.parse(
          sessionStorage.getItem("pendingSubscriptionPayment") || "null"
        );

        if (pending?.reference) return pending.reference;
      } catch {
        // Fall back to the callback URL.
      }

      const params = new URLSearchParams(window.location.search);

      return (
        params.get("reference") ||
        params.get("trxref") ||
        params.get("transactionReference")
      );
    };

    let reference = getReference();
    reference = "HRN-SUB-A96AFE-F1D6E56BB005484C"

    if (!reference) {
      setPhase("error");
      setMessage(
        "We couldn't find the payment reference for this checkout. Please check your transaction history or contact support."
      );
      return () => {
        active = false;
        clearTimeout(timer);
      };
    }

    const checkPayment = async () => {
      if (!active) return;

      try {
        const result = await getSubscriptionPaymentStatus(reference);

        if (!active) return;

        const status = result?.transaction?.status;

        if (status === "paid" && result?.subscriptionActivated) {
          sessionStorage.removeItem("pendingSubscriptionPayment");

          // AuthContext listens for this event and reloads subscription data.
          window.dispatchEvent(new Event(AUTH_CHANGED));

          setPhase("success");
          setMessage(
            "Your subscription payment has been confirmed and your plan is now active."
          );
          return;
        }

        if (["failed", "expired", "refunded", "duplicate"].includes(status)) {
          sessionStorage.removeItem("pendingSubscriptionPayment");
          setPhase("failed");
          setMessage(
            status === "expired"
              ? "This payment session has expired. You can return to pricing and try again."
              : "We couldn't confirm this payment. If you believe you were charged, please contact support."
          );
          return;
        }

        if (Date.now() - startedAt >= MAX_POLL_DURATION) {
          setPhase("pending");
          setMessage(
            "Your payment is still being processed. You can safely return later to check your subscription status."
          );
          return;
        }

        setMessage("Payment is not yet confirmed. We're checking again shortly.");

        timer = setTimeout(checkPayment, POLL_INTERVAL);
      } catch (error) {
        if (!active) return;

        if (Date.now() - startedAt >= MAX_POLL_DURATION) {
          setPhase("pending");
          setMessage(
            "We couldn't confirm the payment yet. Please check your subscription status again shortly."
          );
          return;
        }

        setMessage("We're having trouble checking your payment. Retrying shortly.");
        timer = setTimeout(checkPayment, POLL_INTERVAL);
      }
    };

    checkPayment();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const isSuccess = phase === "success";
  const isFailed = phase === "failed" || phase === "error";
  const isPending = phase === "pending";

  // isSuccess = true
  // isPending = false
  // isFailed = false

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gray-50">
          {isSuccess ? (
            <CheckCircle2 size={34} className="text-green-600" />
          ) : isFailed ? (
            <AlertCircle size={34} className="text-red-500" />
          ) : isPending ? (
            <Clock size={34} className="text-amber-500" />
          ) : (
            <Loader2 size={34} className="animate-spin text-blue-600" />
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          {isSuccess
            ? "Payment successful"
            : isFailed
              ? "Payment not confirmed"
              : isPending
                ? "Payment processing"
                : "Confirming your payment"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-600">{message}</p>

        <div className="mt-7 flex flex-col gap-3">
          {isSuccess ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/dashboard"
                className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Go to dashboard
              </Link>

              <Link
                to="/pricing"
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                View subscription plans
              </Link>
            </>
          )}
        </div>

        <p className="mt-6 text-xs text-gray-400">
          Please don't make another payment while an existing transaction is
          still being verified.
        </p>
      </section>
    </main>
  );
}
