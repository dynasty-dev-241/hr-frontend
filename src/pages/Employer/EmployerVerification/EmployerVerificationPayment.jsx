import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Checkout } from 'payvessel-checkout'; // npm i payvessel-checkout
import { ArrowLeft, CheckCircle2, Loader2, Lock, AlertCircle, ShieldCheck } from 'lucide-react';
import useEmployerVerification from '../../../hooks/UseEmployerVerification';
import { authHeaders } from '../../../context/AuthContext';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const PUBLIC_KEY = import.meta.env.VITE_PAYVESSEL_API_KEY; // the PUBLIC key only
const MOCK = import.meta.env.VITE_PAYMENT_MOCK === 'true'; // dev only, pairs with PAYVESSEL_MOCK on the backend
const dsp = { fontFamily: "'Plus Jakarta Sans', sans-serif" };
const PHONE_RE = /^(\+?234|0)[789][01]\d{8}$/;
const POLL_EVERY_MS = 4000;
const POLL_FOR_MS = 5 * 60 * 1000;

const naira = (n) => `₦${Number(n).toLocaleString('en-NG')}`;

export default function EmployerVerificationPayment() {
  const navigate = useNavigate();
  const status = useEmployerVerification();

  const [phone, setPhone] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | starting | awaiting | paid | failed | timeout
  const [error, setError] = useState('');
  const timer = useRef(null);
  const lastReference = useRef(null);

  const stopPolling = () => {
    clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopPolling, []);

  // Route guard
  useEffect(() => {
    if (status.loading || status.error) return;
    if (status.isEmployer) navigate('/employer', { replace: true });
    else if (status.verification?.status === 'pending') navigate('/dashboard/become-employer/status', { replace: true });
    else if (status.feePaid) navigate('/dashboard/become-employer/verify', { replace: true });
  }, [status, navigate]);

  const [params] = useSearchParams();

  // After payment: short success screen, then on to the documents form.
  useEffect(() => {
    if (phase !== 'paid') return;
    const t = setTimeout(() => navigate('/dashboard/become-employer/verify', { replace: true }), 1500);
    return () => clearTimeout(t);
  }, [phase, navigate]);

  const poll = useCallback((reference) => {
    stopPolling();
    lastReference.current = reference;
    setPhase('awaiting');
    const startedAt = Date.now();

    timer.current = setInterval(async () => {
      if (Date.now() - startedAt > POLL_FOR_MS) {
        stopPolling();
        setPhase('timeout');
        return;
      }
      try {
        const res = await fetch(`${BASE_URL}/payments/${reference}/status`, { headers: authHeaders() });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return;
        const s = data.payment?.status;
        if (s === 'paid') { stopPolling(); setPhase('paid'); }
        else if (s === 'failed' || s === 'expired') { stopPolling(); setPhase('failed'); }
      } catch { /* keep polling */ }
    }, POLL_EVERY_MS);
  }, []);

  // Coming back from Payvessel: the redirect_url carries ?reference=...
  useEffect(() => {
    const ref = params.get('reference');
    if (ref && !status.loading && !status.feePaid) poll(ref);
  }, [status.loading]); // eslint-disable-line

  // const startPayment = async () => {
  // setError('');
  // try {
  //   setPhase('starting');
  //   const res = await fetch(`${BASE_URL}/payments/employer-verification`, {
  //     method: 'POST',
  //     headers: authHeaders(),
  //   });
  const startPayment = async () => {
    setError('');
    const cleanPhone = phone.replace(/\s/g, '');
    if (!MOCK && !PHONE_RE.test(cleanPhone)) {
      setError('Enter a valid Nigerian phone number, e.g. 08012345678.');
      return;
    }
    try {
      setPhase('starting');
      const res = await fetch(`${BASE_URL}/payments/employer-verification`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401) throw new Error('Your session has expired. Please sign in again.');
      if (!res.ok) throw new Error(data?.message || 'Could not start the payment.');

      if (data.alreadyPaid) return setPhase('paid');
      if (MOCK) return poll(data.payment.reference);
      if (!data.checkoutUrl) throw new Error('Payment link was not returned. Please try again.');

      window.location.href = data.checkoutUrl; // leaves the app; the redirect_url brings the user back
    } catch (err) {
      setPhase('idle');
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  // // After payment: short success screen, then on to the documents form.
  // useEffect(() => {
  //   if (phase !== 'paid') return;
  //   const t = setTimeout(() => navigate('dashboard/become-employer/verify', { replace: true }), 1500);
  //   return () => clearTimeout(t);
  // }, [phase, navigate]);

  // // The backend asks Payvessel what really happened. We just keep asking the backend.
  // const poll = useCallback((reference) => {
  //   stopPolling();
  //   lastReference.current = reference;
  //   setPhase('awaiting');
  //   const startedAt = Date.now();

  //   timer.current = setInterval(async () => {
  //     if (Date.now() - startedAt > POLL_FOR_MS) {
  //       stopPolling();
  //       setPhase('timeout');
  //       return;
  //     }
  //     try {
  //       const res = await fetch(`${BASE_URL}/payments/${reference}/verify`, { method: 'POST', headers: authHeaders() });
  //       const data = await res.json().catch(() => ({}));
  //       if (!res.ok) return; // transient problem, try again on the next tick
  //       const s = data.payment?.status;
  //       if (s === 'paid') {
  //         stopPolling();
  //         setPhase('paid');
  //       } else if (s === 'failed' || s === 'expired') {
  //         stopPolling();
  //         setPhase('failed');
  //       }
  //     } catch {
  //       /* network blip: keep polling */
  //     }
  //   }, POLL_EVERY_MS);
  // }, []);

  // const startPayment = async () => {
  //   setError('');
  //   if (!MOCK && !PHONE_RE.test(phone.replace(/\s/g, ''))) {
  //     setError('Enter a valid Nigerian phone number, e.g. 08012345678.');
  //     return;
  //   }

  //   try {
  //     setPhase('starting');

  //     // 1) Ask OUR backend for a payment. Calling it twice returns the same one.
  //     const res = await fetch(`${BASE_URL}/payments/employer-verification`, {
  //       method: 'POST',
  //       headers: authHeaders(),
  //     });
  //     const data = await res.json().catch(() => ({}));
  //     if (res.status === 401) throw new Error('Your session has expired. Please sign in again.');
  //     if (!res.ok) throw new Error(data?.message || 'Could not start the payment.');

  //     if (data.alreadyPaid) return setPhase('paid');

  //     const { payment, customer } = data;

  //     if (MOCK) return poll(payment.reference); // dev: backend mock confirms by itself

  //     // 2) Open Payvessel's checkout on top of our page, using OUR reference.
  //     const checkout = Checkout({ api_key: PUBLIC_KEY });
  //     await checkout.initializeCheckout({
  //       customer_name: customer.name,
  //       customer_email: customer.email,
  //       customer_phone_number: phone.replace(/\s/g, ''),
  //       amount: String(payment.amount),
  //       currency: payment.currency,
  //       reference: payment.reference,
  //       channels: ['BANK_TRANSFER', 'CARD'],
  //       metadata: { purpose: 'employer_verification', reference: payment.reference },
  //       // None of these callbacks is proof of payment. They only tell us to start asking the backend.
  //       onSuccessfulOrder: () => poll(payment.reference),
  //       onClose: () => poll(payment.reference),
  //       onError: (e) => {
  //         console.error('checkout error', e);
  //         setError('The payment window reported a problem. If you were charged, we will detect it automatically.');
  //         poll(payment.reference);
  //       },
  //     });
  //   } catch (err) {
  //     setPhase('idle');
  //     setError(err.message || 'Something went wrong. Please try again.');
  //   }
  // };

  /* ---------------- render ---------------- */

  if (status.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-green-600" />
      </div>
    );
  }
  if (status.error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="max-w-sm rounded-2xl border border-gray-200 bg-white p-6 text-center">
          <p className="text-sm text-gray-700">{status.error}</p>
          <button
            onClick={() => status.refetch()}
            className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-500"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const fee = naira(status.feeNgn ?? 1000);
  const busy = phase === 'starting' || phase === 'awaiting';

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');`}</style>

      <header className="bg-gray-900 px-6 py-10 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => navigate('/dashboard/become-employer')}
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <p className="text-xs font-bold tracking-widest text-green-500">STEP 2 OF 4</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl" style={dsp}>
            Pay the verification fee
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-gray-400">
            A one-time fee covers the manual review of your identity documents by our team.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-0">
        {phase === 'paid' ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 className="text-green-600" size={30} />
            </div>
            <h2 className="text-xl font-extrabold text-gray-900" style={dsp}>
              Payment confirmed
            </h2>
            <p className="mt-2 text-sm text-gray-500">Taking you to the document upload…</p>
          </div>
        ) : (
          <>
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <div className="flex items-baseline justify-between border-b border-gray-100 pb-4">
                <span className="text-sm font-semibold text-gray-900">Employer identity verification</span>
                <span className="text-2xl font-extrabold text-gray-900" style={dsp}>
                  {fee}
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                <li className="flex gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-600" />
                  Your documents are reviewed by a real person.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-600" />
                  Pay once. If you need to resubmit your documents, you do not pay again.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-green-600" />
                  Pay by card or bank transfer. If you already paid, we detect it and never charge you twice.
                </li>
              </ul>
            </section>

            <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
                  <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
                  <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
              )}

              {!MOCK && (
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-gray-900">Phone number</span>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={busy}
                    inputMode="tel"
                    placeholder="08012345678"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 sm:w-72"
                  />
                  <span className="mt-1.5 block text-xs text-gray-500">Required by our payment partner.</span>
                </label>
              )}

              {phase === 'awaiting' && (
                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                  <Loader2 size={16} className="animate-spin text-green-600" />
                  Confirming your payment. Bank transfers can take a minute. You can leave this page open.
                </div>
              )}
              {phase === 'failed' && (
                <p className="text-sm font-medium text-red-700">
                  The payment did not go through. You have not been charged for a failed payment. Please try again.
                </p>
              )}
              {phase === 'timeout' && (
                <p className="text-sm text-gray-600">
                  We have not received your payment yet. If you already paid, it can take a few minutes. Check again,
                  or start over.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                {phase === 'timeout' && (
                  <button
                    onClick={() => poll(lastReference.current)}
                    className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:border-gray-400"
                  >
                    I have paid, check again
                  </button>
                )}
                <button
                  onClick={startPayment}
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-500 disabled:opacity-60"
                  style={dsp}
                >
                  {phase === 'starting' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Starting…
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={16} /> Pay {fee}
                    </>
                  )}
                </button>
              </div>

              <p className="flex items-start gap-2 text-xs text-gray-500">
                <Lock size={14} className="mt-0.5 shrink-0 text-green-600" />
                Payments are processed by Payvessel. We never see or store your card details.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}