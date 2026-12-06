// Integrating the backend Pricing endpoints

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
  ChevronDown,
} from "lucide-react";

import Navbar from "../Navbar";
import Footer from "../Footer";
import { getSubscriptionPlans } from "../../api/subscritpions";

const HIGHLIGHT_SLUG = "intermediate";

const FAQS = [
  [
    "Can I switch plans later?",
    "Yes. You can upgrade or change your plan at any time from your account.",
  ],
  [
    "What do I save by paying yearly?",
    "Yearly savings depend on the prices configured for each plan.",
  ],
  [
    "Do I need a plan to create a CV?",
    "No. CV creation is free on every plan, including Free.",
  ],
  [
    "Can I apply for jobs on the Free plan?",
    "Free users can explore verified job listings, but a paid subscription is required to access full job details and apply.",
  ],
];

const FEATURE_LABELS = {
  canViewEmployerIdentity: "View employer identity and full job details",
  canApplyToJobs: "Apply to jobs",
  canUseAdvancedFilters: "Advanced job filters",
  canBatchApply: "User-controlled bulk applications",
};

const formatMoney = (amountKobo, currency = "NGN") => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountKobo / 100);
};

const getPrice = (plan, interval) => {
  if (plan.isFree) return null;

  return (
    plan.prices?.find(
      (price) =>
        price.intervalUnit === interval &&
        price.intervalCount === 1
    ) || null
  );
};

const getSavingPercent = (plan) => {
  const monthly = getPrice(plan, "month");
  const yearly = getPrice(plan, "year");

  if (!monthly || !yearly || monthly.amountKobo <= 0) return null;

  const annualMonthlyEquivalent = monthly.amountKobo * 12;

  return Math.round(
    ((annualMonthlyEquivalent - yearly.amountKobo) /
      annualMonthlyEquivalent) *
      100
  );
};

const getFeatures = (plan) => {
  const entitlements = plan.entitlements || {};
  const features = ["Free CV creation"];

  const notificationLimit = entitlements.dailyJobNotificationsLimit;

  if (Number.isFinite(notificationLimit)) {
    features.push(
      `${notificationLimit * 7} job notifications per week`
    );
  }

  Object.entries(FEATURE_LABELS).forEach(([key, label]) => {
    if (entitlements[key]) {
      features.push(label);
    }
  });

  if (
    entitlements.canBatchApply &&
    Number.isFinite(entitlements.batchApplicationLimit)
  ) {
    features.push(
      `Up to ${entitlements.batchApplicationLimit} applications per batch`
    );
  }

  return features;
};

const getComparisonValue = (plan, key) => {
  const entitlements = plan.entitlements || {};

  if (key === "cv") return true;

  if (key === "notifications") {
    const limit = entitlements.dailyJobNotificationsLimit;

    return Number.isFinite(limit)
      ? `${limit * 7} / week`
      : "Not included";
  }

  if (key === "bulk") {
    return entitlements.canBatchApply === true;
  }

  return entitlements[key] === true;
};

const Cell = ({ value }) =>
  value === true ? (
    <Check size={16} className="mx-auto text-[#00A86B]" />
  ) : value === false ? (
    <X size={16} className="mx-auto text-zinc-300" />
  ) : (
    <span className="text-xs font-medium text-zinc-600">
      {value}
    </span>
  );

export default function PricingPage() {
  const navigate = useNavigate();

  const [interval, setInterval] = useState("month");
  const [openFaq, setOpenFaq] = useState(0);

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadPlans = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getSubscriptionPlans();

        if (!response.success) {
          throw new Error("Unable to load subscription plans.");
        }

        if (mounted) {
          setPlans(response.plans || []);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Failed to load subscription plans.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadPlans();

    return () => {
      mounted = false;
    };
  }, []);

  const comparisonRows = useMemo(
    () => [
      ["CV creation", "cv"],
      ["Job notifications", "notifications"],
      ["Full job information", "canViewEmployerIdentity"],
      ["Apply to jobs", "canApplyToJobs"],
      ["Advanced filters", "canUseAdvancedFilters"],
      ["Bulk applications", "bulk"],
    ],
    []
  );

  const choose = (plan) => {
    const selectedPrice = getPrice(plan, interval);

    if (!plan.isFree && !selectedPrice) return;

    const query = new URLSearchParams({
      plan: plan.slug,
    });

    if (!plan.isFree) {
      query.set("interval", interval);
    }

    navigate(
      plan.isFree
        ? "/signup"
        : `/signup?${query.toString()}`
    );
  };

  return (
    <React.Fragment>
      <Navbar />

      <main className="font-sans text-black bg-[#F8FAFC]">
        {/* HERO */}
        <section className="px-6 pt-16 pb-10 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-[#00A86B]/10 text-[#064E3B] px-3 py-1 rounded-full">
            <Sparkles size={12} /> Pricing
          </span>

          <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-[#0B0F19]">
            Find the plan that gets you hired faster
          </h1>

          <p className="mt-4 text-gray-500 text-base md:text-lg">
            Start free, upgrade when you are ready to apply to every verified job.
          </p>

          {/* BILLING TOGGLE */}
          <div className="mt-8 inline-flex items-center bg-white border border-gray-200 rounded-full p-1 shadow-sm">
            {[
              ["month", "Monthly"],
              ["year", "Yearly"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setInterval(key)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                  interval === key
                    ? "bg-[#00A86B] text-white"
                    : "text-zinc-500 hover:text-black"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* PLAN CARDS */}
        <section className="px-6 pb-16 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full py-12 text-center text-gray-500">
              Loading subscription plans...
            </div>
          ) : error ? (
            <div className="col-span-full py-12 text-center">
              <p className="text-red-600 text-sm">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-semibold text-[#00A86B]"
              >
                Try again
              </button>
            </div>
          ) : plans.length === 0 ? (
            <div className="col-span-full py-12 text-center text-gray-500">
              No subscription plans are currently available.
            </div>
          ) : (
            plans.map((plan) => {
              const featured = plan.slug === HIGHLIGHT_SLUG;
              const price = getPrice(plan, interval);
              const saving = getSavingPercent(plan);
              const features = getFeatures(plan);
              const unavailable = !plan.isFree && !price;

              return (
                <div
                  key={plan._id || plan.slug}
                  className={`relative bg-white rounded-2xl p-6 flex flex-col shadow-sm transition-all hover:shadow-md ${
                    featured
                      ? "border-2 border-[#00A86B] ring-4 ring-[#00A86B]/10 lg:-translate-y-2"
                      : "border border-gray-200"
                  }`}
                >
                  {featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00A86B] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                      Most popular
                    </span>
                  )}

                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#00A86B]">
                    {plan.name}
                  </h3>

                  <p className="mt-2 text-xs text-gray-500 min-h-[32px]">
                    {plan.description}
                  </p>

                  <div className="mt-5">
                    {plan.isFree ? (
                      <span className="text-4xl font-extrabold text-[#0B0F19]">
                        Free
                      </span>
                    ) : price ? (
                      <>
                        <span className="text-4xl font-extrabold text-[#0B0F19] tracking-tight">
                          {formatMoney(price.amountKobo, plan.currency)}
                        </span>

                        <span className="text-sm text-gray-400">
                          {" "}/ {interval}
                        </span>

                        <p className="mt-1 text-[11px] text-gray-400 min-h-[16px]">
                          {interval === "year"
                            ? saving !== null
                              ? `${saving}% cheaper than paying monthly`
                              : "Billed yearly"
                            : "Billed monthly"}
                        </p>
                      </>
                    ) : (
                      <span className="text-sm font-medium text-gray-400">
                        {interval === "year"
                          ? "Yearly billing unavailable"
                          : "Monthly billing unavailable"}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => choose(plan)}
                    disabled={unavailable}
                    className={`mt-6 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      featured || plan.slug === "advance"
                        ? "bg-[#00A86B] text-white hover:opacity-90"
                        : "bg-[#0B0F19] text-white hover:bg-zinc-800"
                    }`}
                  >
                    {plan.isFree
                      ? "Get started free"
                      : unavailable
                        ? "Unavailable"
                        : `Choose ${plan.name}`}
                  </button>

                  <ul className="mt-6 pt-6 border-t border-gray-100 space-y-3 text-sm text-zinc-700">
                    {features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5"
                      >
                        <Check
                          size={16}
                          className="mt-0.5 shrink-0 text-[#00A86B]"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </section>

        {/* TRUST STRIP */}
        <section className="px-6 pb-16 max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            [
              ShieldCheck,
              "Verified jobs",
              "Apply with confidence to checked listings.",
            ],
            [
              Zap,
              "Apply faster",
              "Advanced filters and user-controlled bulk applications.",
            ],
            [
              Sparkles,
              "Stay in the loop",
              "Job alerts that match your profile.",
            ],
          ].map(([Icon, title, text]) => (
            <div
              key={title}
              className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
            >
              <div className="p-2.5 bg-[#00A86B]/10 text-[#00A86B] rounded-lg">
                <Icon size={18} />
              </div>

              <div>
                <h4 className="font-bold text-sm text-[#0B0F19]">
                  {title}
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* COMPARISON TABLE */}
        {!loading && !error && plans.length > 0 && (
          <section className="px-6 pb-16 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">
              Compare plans
            </h2>

            <div className="overflow-x-auto bg-white border border-gray-200 rounded-2xl shadow-sm">
              <table className="w-full text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-gray-100 bg-[#F8FAFC]">
                    <th className="text-left p-4 font-semibold text-zinc-500">
                      Feature
                    </th>

                    {plans.map((plan) => (
                      <th
                        key={plan.slug}
                        className={`p-4 font-bold ${
                          plan.slug === HIGHLIGHT_SLUG
                            ? "text-[#00A86B]"
                            : "text-[#0B0F19]"
                        }`}
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {comparisonRows.map(([label, key]) => (
                    <tr
                      key={key}
                      className="border-b border-gray-50 last:border-0"
                    >
                      <td className="p-4 text-zinc-700 font-medium">
                        {label}
                      </td>

                      {plans.map((plan) => (
                        <td
                          key={plan.slug}
                          className="p-4 text-center"
                        >
                          <Cell
                            value={getComparisonValue(plan, key)}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="px-6 pb-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">
            Frequently asked questions
          </h2>

          <div className="space-y-3">
            {FAQS.map(([question, answer], index) => (
              <div
                key={question}
                className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
              >
                <button
                  onClick={() =>
                    setOpenFaq(openFaq === index ? -1 : index)
                  }
                  className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold text-sm text-[#0B0F19]"
                >
                  {question}

                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-gray-400 transition-transform ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {openFaq === index && (
                  <p className="px-5 pb-5 -mt-1 text-sm text-gray-500">
                    {answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-6 pb-20">
          <div className="max-w-5xl mx-auto bg-[#0B0F19] rounded-3xl px-8 py-12 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              Ready to land your next role?
            </h2>

            <p className="mt-2 text-zinc-400 text-sm">
              Create your free account in minutes. Upgrade whenever you like.
            </p>

            <button
              onClick={() => navigate("/signup")}
              className="mt-6 bg-[#00A86B] hover:opacity-90 text-white font-semibold text-sm px-8 py-3 rounded-lg transition-colors"
            >
              Create free account
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </React.Fragment>
  );
}



// import React, { useState } from 'react';
// import { useNavigate, useSearchParams } from 'react-router-dom';
// import { Check, X, Sparkles, Tag, ShieldCheck, Zap, ChevronDown } from 'lucide-react';

// import Navbar from '../Navbar';
// import Footer from '../Footer';
// import { PLANS, PROMO, HIGHLIGHT_SLUG, naira, savingPercent } from '../../data/plans';

// /* Plans, prices and the promo live in ../data/plans.js, shared with the landing page. */

// // Rows of the comparison table: [label, free, basic, intermediate, advance]
// const COMPARE = [
//     ['CV creation', true, true, true, true],
//     ['Job notifications', '14 / week', 'Standard', 'Increased', 'Increased'],
//     ['Full job information', false, true, true, true],
//     ['Verified job access', false, true, true, true],
//     ['Apply to all jobs', false, true, true, true],
//     ['Job requests', false, true, true, true],
//     ['Advanced filters', false, true, true, true],
//     ['Bulk applications', false, false, false, true],
// ];

// const FAQS = [
//     ['Can I switch plans later?', 'Yes. You can upgrade or change your plan at any time from your account.'],
//     ['What do I save by paying yearly?', 'Yearly billing works out to 12% less than paying monthly for every paid plan.'],
//     ['How do I use a promo code?', 'Open the link from our email and your code is applied automatically, or enter it at checkout.'],
//     ['Do I need a plan to create a CV?', 'No. CV creation is free on every plan, including Free.'],
// ];

// /* ------------------------------------------------------------------ */
// /* 2. HELPERS                                                          */
// /* ------------------------------------------------------------------ */
// const Cell = ({ value }) =>
//     value === true ? <Check size={16} className="mx-auto text-[#00A86B]" />
//         : value === false ? <X size={16} className="mx-auto text-zinc-300" />
//             : <span className="text-xs font-medium text-zinc-600">{value}</span>;

// /* ------------------------------------------------------------------ */
// /* 3. PAGE                                                             */
// /* ------------------------------------------------------------------ */
// export default function PricingPage() {
//     const navigate = useNavigate();
//     const [params] = useSearchParams();
//     const [interval, setInterval] = useState('month'); // 'month' | 'year'
//     const [openFaq, setOpenFaq] = useState(0);

//     // Emails link to /pricing?promo=BF20, so we pick the code up here.
//     const promoCode = params.get('promo') || (PROMO.active ? PROMO.code : '');

//     const choose = (plan) => {
//         const q = new URLSearchParams({ plan: plan.slug, interval });
//         if (promoCode && plan.month > 0) q.set('promo', promoCode);
//         navigate(plan.slug === 'free' ? '/signup' : `/signup?${q.toString()}`);
//     };

//     return (
//         <React.Fragment>
//             <Navbar />
//             <main className="font-sans text-black bg-[#F8FAFC]">

//                 {/* HERO */}
//                 <section className="px-6 pt-16 pb-10 text-center max-w-3xl mx-auto">
//                     <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-[#00A86B]/10 text-[#064E3B] px-3 py-1 rounded-full">
//                         <Sparkles size={12} /> Pricing
//                     </span>
//                     <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-[#0B0F19]">
//                         Find the plan that gets you hired faster
//                     </h1>
//                     <p className="mt-4 text-gray-500 text-base md:text-lg">
//                         Start free, upgrade when you are ready to apply to every verified job.
//                     </p>

//                     {/* PROMO BANNER */}
//                     {PROMO.active && (
//                         <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 bg-[#0B0F19] text-white rounded-xl px-5 py-3 text-sm">
//                             <span className="flex items-center gap-2 font-bold">
//                                 <Tag size={16} className="text-[#00A86B]" />
//                                 {PROMO.title}: up to {PROMO.percentOff}% off all plans
//                             </span>
//                             {PROMO.urgency && (
//                                 <span className="text-xs font-semibold text-amber-300">{PROMO.urgency}</span>
//                             )}
//                             {promoCode && (
//                                 <span className="font-mono text-xs bg-[#00A86B] px-2.5 py-1 rounded-md">
//                                     Code {promoCode} applied
//                                 </span>
//                             )}
//                         </div>
//                     )}

//                     {/* BILLING TOGGLE */}
//                     <div className="mt-8 inline-flex items-center bg-white border border-gray-200 rounded-full p-1 shadow-sm">
//                         {[['month', 'Monthly'], ['year', 'Yearly']].map(([key, label]) => (
//                             <button
//                                 key={key}
//                                 onClick={() => setInterval(key)}
//                                 className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${interval === key ? 'bg-[#00A86B] text-white' : 'text-zinc-500 hover:text-black'
//                                     }`}
//                             >
//                                 {label}
//                                 {key === 'year' && (
//                                     <span className={`ml-2 text-[10px] font-bold ${interval === 'year' ? 'text-white/80' : 'text-[#00A86B]'}`}>
//                                         Save 12%
//                                     </span>
//                                 )}
//                             </button>
//                         ))}
//                     </div>
//                 </section>

//                 {/* PLAN CARDS */}
//                 <section className="px-6 pb-16 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//                     {PLANS.map((plan) => {
//                         const featured = plan.slug === HIGHLIGHT_SLUG;
//                         const price = interval === 'month' ? plan.month : plan.year;
//                         return (
//                             <div
//                                 key={plan.slug}
//                                 className={`relative bg-white rounded-2xl p-6 flex flex-col shadow-sm transition-all hover:shadow-md ${featured ? 'border-2 border-[#00A86B] ring-4 ring-[#00A86B]/10 lg:-translate-y-2' : 'border border-gray-200'
//                                     }`}
//                             >
//                                 {featured && (
//                                     <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00A86B] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
//                                         Most popular
//                                     </span>
//                                 )}

//                                 <h3 className="text-sm font-bold uppercase tracking-wider text-[#00A86B]">{plan.name}</h3>
//                                 <p className="mt-2 text-xs text-gray-500 min-h-[32px]">{plan.tagline}</p>

//                                 <div className="mt-5">
//                                     {plan.month === 0 ? (
//                                         <span className="text-4xl font-extrabold text-[#0B0F19]">Free</span>
//                                     ) : (
//                                         <>
//                                             <span className="text-4xl font-extrabold text-[#0B0F19] tracking-tight">{naira(price)}</span>
//                                             <span className="text-sm text-gray-400"> / {interval}</span>
//                                             <p className="mt-1 text-[11px] text-gray-400 min-h-[16px]">
//                                                 {interval === 'year' ? `${savingPercent(plan)}% cheaper than paying monthly` : 'Billed monthly'}
//                                             </p>
//                                         </>
//                                     )}
//                                 </div>

//                                 <button
//                                     onClick={() => choose(plan)}
//                                     className={`mt-6 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${featured || plan.slug === 'advance'
//                                             ? 'bg-[#00A86B] text-white hover:opacity-90'
//                                             : 'bg-[#0B0F19] text-white hover:bg-zinc-800'
//                                         }`}
//                                 >
//                                     {plan.month === 0 ? 'Get started free' : 'Choose ' + plan.name}
//                                 </button>

//                                 <ul className="mt-6 pt-6 border-t border-gray-100 space-y-3 text-sm text-zinc-700">
//                                     {plan.features.map((f) => (
//                                         <li key={f} className="flex items-start gap-2.5">
//                                             <Check size={16} className="mt-0.5 shrink-0 text-[#00A86B]" />
//                                             <span>{f}</span>
//                                         </li>
//                                     ))}
//                                 </ul>
//                             </div>
//                         );
//                     })}
//                 </section>

//                 {/* TRUST STRIP */}
//                 <section className="px-6 pb-16 max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
//                     {[
//                         [ShieldCheck, 'Verified jobs', 'Apply with confidence to checked listings.'],
//                         [Zap, 'Apply faster', 'Advanced filters and bulk applications.'],
//                         [Sparkles, 'Stay in the loop', 'Job alerts that match your profile.'],
//                     ].map(([Icon, title, text]) => (
//                         <div key={title} className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
//                             <div className="p-2.5 bg-[#00A86B]/10 text-[#00A86B] rounded-lg"><Icon size={18} /></div>
//                             <div>
//                                 <h4 className="font-bold text-sm text-[#0B0F19]">{title}</h4>
//                                 <p className="text-xs text-gray-500 mt-0.5">{text}</p>
//                             </div>
//                         </div>
//                     ))}
//                 </section>

//                 {/* COMPARISON TABLE */}
//                 <section className="px-6 pb-16 max-w-5xl mx-auto">
//                     <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">Compare plans</h2>
//                     <div className="overflow-x-auto bg-white border border-gray-200 rounded-2xl shadow-sm">
//                         <table className="w-full text-sm min-w-[560px]">
//                             <thead>
//                                 <tr className="border-b border-gray-100 bg-[#F8FAFC]">
//                                     <th className="text-left p-4 font-semibold text-zinc-500">Feature</th>
//                                     {PLANS.map((p) => (
//                                         <th key={p.slug} className={`p-4 font-bold ${p.slug === HIGHLIGHT_SLUG ? 'text-[#00A86B]' : 'text-[#0B0F19]'}`}>
//                                             {p.name}
//                                         </th>
//                                     ))}
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {COMPARE.map(([label, ...cells]) => (
//                                     <tr key={label} className="border-b border-gray-50 last:border-0">
//                                         <td className="p-4 text-zinc-700 font-medium">{label}</td>
//                                         {cells.map((c, i) => (
//                                             <td key={i} className="p-4 text-center"><Cell value={c} /></td>
//                                         ))}
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     </div>
//                 </section>

//                 {/* FAQ */}
//                 <section className="px-6 pb-16 max-w-3xl mx-auto">
//                     <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">Frequently asked questions</h2>
//                     <div className="space-y-3">
//                         {FAQS.map(([q, a], i) => (
//                             <div key={q} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
//                                 <button
//                                     onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
//                                     className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold text-sm text-[#0B0F19]"
//                                 >
//                                     {q}
//                                     <ChevronDown size={18} className={`shrink-0 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
//                                 </button>
//                                 {openFaq === i && <p className="px-5 pb-5 -mt-1 text-sm text-gray-500">{a}</p>}
//                             </div>
//                         ))}
//                     </div>
//                 </section>

//                 {/* FINAL CTA */}
//                 <section className="px-6 pb-20">
//                     <div className="max-w-5xl mx-auto bg-[#0B0F19] rounded-3xl px-8 py-12 text-center">
//                         <h2 className="text-2xl md:text-3xl font-extrabold text-white">Ready to land your next role?</h2>
//                         <p className="mt-2 text-zinc-400 text-sm">Create your free account in minutes. Upgrade whenever you like.</p>
//                         <button
//                             onClick={() => navigate('/signup')}
//                             className="mt-6 bg-[#00A86B] hover:opacity-90 text-white font-semibold text-sm px-8 py-3 rounded-lg transition-colors"
//                         >
//                             Create free account
//                         </button>
//                     </div>
//                 </section>
//             </main>
//             <Footer />
//         </React.Fragment>
//     );
// }