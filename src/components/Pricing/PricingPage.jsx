import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, Sparkles, ShieldCheck, Zap, ChevronDown, Info, Loader2, Phone } from "lucide-react";

import Navbar from "../Navbar";
import Footer from "../Footer";
import {
    getSubscriptionPlans,
    getMySubscription,
    createSubscriptionCheckout,
} from "../../api/subscriptions";
import { handleGoogleLogin } from "../../utils/AuthenticationUtilities";
import { savePostLoginRedirect } from "../../lib/postLoginRedirect";

// Marketing choice only. If the backend ever sends `isFeatured: true` on a plan, that wins.
const FALLBACK_HIGHLIGHT_SLUG = "intermediate";

/* ------------------------------------------------------------------ */
/* Feature definitions                                                 */
/* Each row reads the plan's real `entitlements` object. Nothing about */
/* which plan has what is hardcoded here, only how to LABEL a key.     */
/*   on   -> included (check) or not (cross)                           */
/*   text -> sentence shown inside the plan card                       */
/*   cell -> value shown in the comparison table (boolean or string)   */
/* ------------------------------------------------------------------ */
const FEATURES = [
    {
        id: "cv",
        label: "CV creation",
        resolve: (e) => ({ on: !!e.cvCreation, text: "Free CV creation", cell: !!e.cvCreation }),
    },
    {
        id: "notifications",
        label: "Job notifications",
        resolve: (e) => {
            if (e.notifications?.limit) {
                const { limit, period = "week" } = e.notifications;
                return { on: true, text: `${limit} job notifications per ${period}`, cell: `${limit} / ${period}` };
            }
            if (e.increasedNotifications) {
                return { on: true, text: "Increased job notifications", cell: "Increased" };
            }
            return { on: true, text: "Job notifications", cell: "Standard" };
        },
    },
    {
        id: "jobInfo",
        label: "Employer & job details",
        resolve: (e) => {
            if (e.fullJobInformation) {
                return { on: true, text: "Full job details and employer identity", cell: "Full" };
            }
            if (e.partialJobInformation) {
                return { on: true, text: "Browse jobs (employer details hidden)", cell: "Partial" };
            }
            return { on: false, text: "Job details", cell: false };
        },
    },
    {
        id: "verified",
        label: "Verified job access",
        resolve: (e) => ({ on: !!e.verifiedJobAccess, text: "Access to verified jobs", cell: !!e.verifiedJobAccess }),
    },
    {
        id: "apply",
        label: "Apply to jobs",
        resolve: (e) => ({ on: !!e.applyToAllJobs, text: "Apply to all jobs", cell: !!e.applyToAllJobs }),
    },
    {
        id: "requests",
        label: "Job requests",
        resolve: (e) => ({ on: !!e.jobRequests, text: "Job requests", cell: !!e.jobRequests }),
    },
    {
        id: "filters",
        label: "Advanced filters",
        resolve: (e) => ({ on: !!e.advancedFilters, text: "Advanced job filters", cell: !!e.advancedFilters }),
    },
    {
        id: "bulk",
        label: "Bulk applications",
        resolve: (e) => ({
            on: !!e.bulkApplications,
            text: "Bulk applications (you choose every job)",
            cell: !!e.bulkApplications,
        }),
    },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const formatMoney = (amountKobo, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amountKobo / 100);

const getPrice = (plan, unit) =>
    plan.prices?.find((p) => p.intervalUnit === unit && p.intervalCount === 1) ?? null;

const getSavingPercent = (plan) => {
    const monthly = getPrice(plan, "month");
    const yearly = getPrice(plan, "year");
    if (!monthly || !yearly || monthly.amountKobo <= 0) return null;
    const full = monthly.amountKobo * 12;
    return Math.round(((full - yearly.amountKobo) / full) * 100);
};

const Cell = ({ value, dark }) =>
    value === true ? (
        <Check size={16} className="mx-auto text-[#00A86B]" />
    ) : value === false ? (
        <X size={16} className={`mx-auto ${dark ? "text-zinc-500" : "text-zinc-300"}`} />
    ) : (
        <span className="text-xs font-semibold text-zinc-700">{value}</span>
    );

/* Shown when an unpaid checkout already exists and the user picked a different plan. */
function ActiveCheckoutModal({ wantedPlan, pending, submitting, error, onContinue, onSwitch, onClose }) {
    const expires = pending.checkoutExpiresAt
        ? new Date(pending.checkoutExpiresAt).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })
        : null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
            onClick={submitting ? undefined : onClose}
        >
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <h2 className="text-lg font-bold text-[#0B0F19]">You have an unfinished payment</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">
                    You started checkout for{" "}
                    <span className="font-semibold text-zinc-800">
                        {pending.planName || "another plan"}
                        {pending.intervalUnit ? ` (${pending.intervalUnit}ly)` : ""}
                    </span>
                    {expires ? `, which stays open until ${expires}` : ""}. What would you like to do?
                </p>

                {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

                <div className="mt-6 space-y-2">
                    <button
                        onClick={onContinue}
                        disabled={submitting}
                        className="w-full rounded-xl bg-[#00A86B] px-5 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        Continue with {pending.planName || "that payment"}
                    </button>
                    <button
                        onClick={onSwitch}
                        disabled={submitting}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-zinc-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                        {submitting && <Loader2 size={15} className="animate-spin" />}
                        Switch to {wantedPlan.name} instead
                    </button>
                    <button
                        onClick={onClose}
                        disabled={submitting}
                        className="w-full rounded-xl px-5 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-gray-400">
                    Already sent a transfer for the earlier plan? Choose "Continue" so we can confirm it. Switching won't
                    charge you twice.
                </p>
            </div>
        </div>
    );
}

/* Asks for a phone number only when the backend says it needs one. */
function PhoneModal({ plan, error, submitting, onSubmit, onClose }) {
    const [phone, setPhone] = useState("");
    const [localError, setLocalError] = useState("");

    const submit = (e) => {
        e.preventDefault();
        const cleaned = phone.replace(/[\s\-()]/g, "");
        if (!/^(\+?234|0)\d{10}$/.test(cleaned)) {
            setLocalError("Enter a valid Nigerian number, e.g. 08012345678.");
            return;
        }
        setLocalError("");
        onSubmit(cleaned);
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
            onClick={submitting ? undefined : onClose}
        >
            <form
                onSubmit={submit}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00A86B]/10 text-[#00A86B]">
                    <Phone size={20} />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#0B0F19]">One last thing before payment</h2>
                <p className="mt-1.5 text-sm text-gray-500">
                    Our payment provider needs a phone number to set up your {plan.name} checkout.
                </p>

                <label className="mt-5 block text-xs font-semibold text-zinc-600">Phone number</label>
                <input
                    type="tel"
                    autoFocus
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08012345678"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-[#00A86B] focus:outline-none focus:ring-2 focus:ring-[#00A86B]/20"
                />
                {(localError || error) && <p className="mt-2 text-xs text-red-600">{localError || error}</p>}

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00A86B] px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
                    >
                        {submitting && <Loader2 size={15} className="animate-spin" />}
                        {submitting ? "Redirecting…" : "Continue to payment"}
                    </button>
                </div>
            </form>
        </div>
    );
}

function PlanSkeleton() {
    return (
        <div className="animate-pulse rounded-3xl border border-gray-200 bg-white p-7">
            <div className="h-4 w-20 rounded bg-gray-200" />
            <div className="mt-4 h-3 w-40 rounded bg-gray-100" />
            <div className="mt-8 h-10 w-32 rounded bg-gray-200" />
            <div className="mt-8 h-11 rounded-xl bg-gray-200" />
            <div className="mt-8 space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-3 rounded bg-gray-100" />
                ))}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function PricingPage() {
    const navigate = useNavigate();
    const isLoggedIn = !!localStorage.getItem("authToken");

    const [billingInterval, setBillingInterval] = useState("month");
    const [openFaq, setOpenFaq] = useState(0);

    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const [currentSlug, setCurrentSlug] = useState(null); // the logged-in user's current plan
    const [notice, setNotice] = useState("");

    // Checkout state
    const [checkingOutSlug, setCheckingOutSlug] = useState(null); // plan currently being sent to payment
    const [phoneModalPlan, setPhoneModalPlan] = useState(null);
    const [phoneError, setPhoneError] = useState("");
    // Set when the backend says "you already have an unpaid checkout"
    const [conflict, setConflict] = useState(null); // { plan: wantedPlan, pending: existingCheckout }

    //   This prevents a React re-render from initiating the same checkout more than once.
    const resumeCheckoutStarted = useRef(false);

    // 1) Public plans from GET /subscriptions/plans
    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getSubscriptionPlans();
                if (!response.success) throw new Error("Unable to load subscription plans.");

                const list = (response.plans || [])
                    .filter((p) => p.isActive !== false && p.isPublished !== false)
                    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

                if (mounted) setPlans(list);
            } catch (err) {
                if (mounted) setError(err.message || "Failed to load subscription plans.");
            } finally {
                if (mounted) setLoading(false);
            }
        })();

        return () => {
            mounted = false;
        };
    }, [reloadKey]);

    // 2) The user's own plan from GET /subscriptions/me (only when signed in).
    //    Failure is non-fatal: the page simply won't show a "Current plan" badge.
    useEffect(() => {
        if (!isLoggedIn) return;
        let mounted = true;

        getMySubscription()
            .then((res) => {
                if (mounted) setCurrentSlug(res.plan?.slug ?? null);
            })
            .catch(() => { });

        return () => {
            mounted = false;
        };
    }, [isLoggedIn]);

    const hasYearly = useMemo(() => plans.some((p) => getPrice(p, "year")), [plans]);

    const maxSaving = useMemo(
        () => Math.max(0, ...plans.map((p) => getSavingPercent(p) || 0)),
        [plans]
    );

    const highlightSlug = useMemo(
        () => plans.find((p) => p.isFeatured)?.slug ?? FALLBACK_HIGHLIGHT_SLUG,
        [plans]
    );

    const faqs = useMemo(
        () => [
            ["Can I switch plans later?", "Yes. You can upgrade or change your plan at any time from your account."],
            [
                "What do I save by paying yearly?",
                maxSaving > 0
                    ? `Yearly billing saves you up to ${maxSaving}% compared with paying month by month.`
                    : "Yearly billing is available on paid plans and is billed once a year.",
            ],
            ["Do I need a plan to create a CV?", "No. CV creation is free on every plan, including Free."],
            [
                "Can I apply for jobs on the Free plan?",
                "Free accounts can browse verified jobs, but employer details are hidden and applying needs a paid plan.",
            ],
            [
                "Will jobs be applied to automatically?",
                "Never. Even with bulk applications, you pick every job and confirm before anything is sent.",
            ],
        ],
        [maxSaving]
    );

    // const handleChoose = (plan) => {
    //     const price = getPrice(plan, billingInterval);
    //     if (!plan.isFree && !price) return;

    //     // Guests sign up first, carrying their choice along.
    //     if (!isLoggedIn) {
    //         if (plan.isFree) return navigate("/signup");
    //         const q = new URLSearchParams({ plan: plan.slug, interval: billingInterval });
    //         return navigate(`/signup?${q.toString()}`);
    //     }

    //     // Signed-in user picking a paid plan -> checkout.
    //     return startCheckout(plan);
    // };

    const handleChoose = (plan) => {
        const price = getPrice(plan, billingInterval);

        if (!plan.isFree && !price) return;

        // Guests selecting the Free plan go to the central registration platform.
        if (!isLoggedIn && plan.isFree) {
            // window.location.assign("https://signup.com.ng");
            handleGoogleLogin();
            return;
        }

        // Guests selecting a paid plan must authenticate before checkout.
        if (!isLoggedIn) {
            try {
                sessionStorage.setItem(
                    "pendingSubscriptionCheckout",
                    JSON.stringify({
                        planSlug: plan.slug,
                        interval: billingInterval,
                        createdAt: Date.now(),
                    })
                );
            } catch {
                setNotice(
                    "Your browser could not save your plan selection. Please enable session storage and try again."
                );
                return;
            }

            // After SSO authentication, return to PricingPage and resume checkout.
            savePostLoginRedirect("/pricing?resumeCheckout=1");

            // window.location.assign(
            //     "https://signup.com.ng/sso/authorize?service=cv-app"
            // );
            handleGoogleLogin()

            return;
        }

        // Authenticated users proceed directly to checkout.
        return startCheckout(plan);
    };

    const startCheckout = async (plan, phoneNumber, options = {}) => {
        const intervalUnit = options.intervalUnit || billingInterval;

        setNotice("");
        setPhoneError("");
        setCheckingOutSlug(plan.slug);

        try {
            const res = await createSubscriptionCheckout({
                planId: plan._id, // backend expects the plan's Mongo _id, not the slug
                // intervalUnit: billingInterval,
                intervalUnit,
                intervalCount: 1,
                ...(phoneNumber ? { phoneNumber } : {}),
                // Only sent after the user explicitly chose "switch plan" in the conflict dialog.
                ...(options.replacePending ? { replacePendingCheckout: true } : {}),
            });

            const checkoutUrl = res.transaction?.checkoutUrl;
            if (!checkoutUrl) throw new Error("We couldn't start the payment. Please try again.");

            // The return page needs the reference to verify the payment.
            try {
                sessionStorage.setItem(
                    "pendingSubscriptionPayment",
                    JSON.stringify({
                        reference: res.transaction.reference,
                        planName: plan.name,
                        // interval: billingInterval,
                        interval: intervalUnit,
                        startedAt: Date.now(),
                    })
                );
            } catch {
                /* storage blocked: the return page falls back to ?reference= */
            }

            // Leave the app for PayVessel's hosted checkout. Button stays disabled meanwhile.
            window.location.assign(checkoutUrl);
        } catch (err) {
            if (err.code === "ACTIVE_CHECKOUT_EXISTS" && err.data?.pendingCheckout) {
                // Unpaid checkout already open: let the user choose, don't just fail.
                setPhoneModalPlan(null);
                setConflict({
                    plan, pending: err.data.pendingCheckout, intervalUnit,
                });
            } else if (err.code === "PAYMENT_ALREADY_COMPLETED") {
                // The "abandoned" checkout was actually paid. Refresh their plan instead of charging twice.
                setConflict(null);
                setNotice("Checking your earlier payment…");
                // Never trust the error code alone: only celebrate if the account really is paid.
                getMySubscription()
                    .then((r) => {
                        setCurrentSlug(r.plan?.slug ?? null);
                        setNotice(
                            r.isPaid
                                ? "Good news: your earlier payment was received and your plan is active."
                                : "We couldn't confirm that payment yet. If you already paid, it can take a few minutes to show up. Otherwise, please choose your plan again."
                        );
                    })
                    .catch(() => setNotice("We couldn't confirm your earlier payment. Please refresh in a moment."));
            } else if (err.code === "PHONE_NUMBER_REQUIRED" || err.code === "INVALID_PHONE_NUMBER") {
                setPhoneModalPlan(plan);
                // Only show the error text if they already tried a number.
                setPhoneError(phoneNumber ? err.message : "");
            } else {
                setNotice(err.message || "Unable to start checkout. Please try again.");
            }
            setCheckingOutSlug(null);
        }
    };

    useEffect(() => {
        if (
            !isLoggedIn ||
            loading ||
            plans.length === 0 ||
            resumeCheckoutStarted.current
        ) {
            return;
        }

        const params = new URLSearchParams(window.location.search);

        if (params.get("resumeCheckout") !== "1") return;

        let pending;

        try {
            const stored = sessionStorage.getItem("pendingSubscriptionCheckout");
            pending = stored ? JSON.parse(stored) : null;
        } catch {
            setNotice("We couldn't recover your selected plan. Please choose your plan again.");
            return;
        }

        if (!pending?.planSlug) {
            setNotice("Your previous plan selection could not be recovered. Please select a plan again.");
            window.history.replaceState({}, document.title, "/pricing");
            return;
        }

        const plan = plans.find(
            (item) => item.slug === pending.planSlug
        );

        if (!plan || plan.isFree) {
            sessionStorage.removeItem("pendingSubscriptionCheckout");

            setNotice("The selected subscription plan is no longer available. Please choose another plan.");

            window.history.replaceState({}, document.title, "/pricing");
            return;
        }

        const interval =
            pending.interval === "year" ? "year" : "month";

        // Mark it as handled before starting checkout.
        resumeCheckoutStarted.current = true;

        // Consume the pre-authentication selection.
        sessionStorage.removeItem("pendingSubscriptionCheckout");

        // Remove the temporary query parameter.
        window.history.replaceState({}, document.title, "/pricing");

        setBillingInterval(interval);

        // Start checkout with the exact interval the guest selected.
        startCheckout(plan, undefined, {
            intervalUnit: interval,
        });
    }, [isLoggedIn, loading, plans, startCheckout]);

    const buttonState = (plan, price) => {
        if (checkingOutSlug === plan.slug) return { label: "Redirecting to payment…", disabled: true, busy: true };
        if (currentSlug === plan.slug) return { label: "Current plan", disabled: true };
        if (plan.isFree && isLoggedIn) return { label: "Included", disabled: true };
        if (plan.isFree) return { label: "Get started free", disabled: false };
        if (!price) return { label: "Unavailable", disabled: true };
        return { label: isLoggedIn ? `Upgrade to ${plan.name}` : `Choose ${plan.name}`, disabled: false };
    };

    return (
        <React.Fragment>
            <Navbar />

            <main className="bg-[#F8FAFC] font-sans text-black">
                {/* HERO */}
                <section className="relative overflow-hidden px-6 pb-10 pt-16 text-center">
                    <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-[#00A86B]/10 blur-3xl" />
                    <div className="relative mx-auto max-w-3xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A86B]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#064E3B]">
                            <Sparkles size={12} /> Pricing
                        </span>

                        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0B0F19] md:text-5xl">
                            Find the plan that gets you hired faster
                        </h1>
                        <p className="mt-4 text-base text-gray-500 md:text-lg">
                            Start free. Upgrade when you're ready to see who's hiring and apply to every verified job.
                        </p>

                        {/* BILLING TOGGLE */}
                        {hasYearly && (
                            <div className="mt-8 inline-flex items-center rounded-full border border-gray-200 bg-white p-1 shadow-sm">
                                {[
                                    ["month", "Monthly"],
                                    ["year", "Yearly"],
                                ].map(([key, label]) => (
                                    <button
                                        key={key}
                                        onClick={() => setBillingInterval(key)}
                                        className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${billingInterval === key ? "bg-[#00A86B] text-white" : "text-zinc-500 hover:text-black"
                                            }`}
                                    >
                                        {label}
                                        {key === "year" && maxSaving > 0 && (
                                            <span
                                                className={`ml-2 text-[10px] font-bold ${billingInterval === "year" ? "text-white/80" : "text-[#00A86B]"
                                                    }`}
                                            >
                                                Save up to {maxSaving}%
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {notice && (
                    <div className="mx-auto mb-6 flex max-w-3xl items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        <Info size={16} className="mt-0.5 shrink-0" />
                        <span className="flex-1">{notice}</span>
                        <button onClick={() => setNotice("")} aria-label="Dismiss">
                            <X size={14} />
                        </button>
                    </div>
                )}

                {/* PLAN CARDS */}
                <section className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 pb-16 md:grid-cols-2 lg:grid-cols-4">
                    {loading ? (
                        Array.from({ length: 4 }).map((_, i) => <PlanSkeleton key={i} />)
                    ) : error ? (
                        <div className="col-span-full py-12 text-center">
                            <p className="text-sm text-red-600">{error}</p>
                            <button
                                onClick={() => setReloadKey((k) => k + 1)}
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
                            const featured = plan.slug === highlightSlug;
                            const price = getPrice(plan, billingInterval);
                            const saving = getSavingPercent(plan);
                            const btn = buttonState(plan, price);
                            const entitlements = plan.entitlements || {};
                            const isCurrent = currentSlug === plan.slug;

                            // Yearly plans show the per-month equivalent, with the yearly total underneath.
                            const displayKobo =
                                price && billingInterval === "year" ? Math.round(price.amountKobo / 12) : price?.amountKobo;

                            return (
                                <div
                                    key={plan._id || plan.slug}
                                    className={`relative flex flex-col rounded-3xl p-7 transition-all hover:shadow-xl ${featured
                                        ? "bg-[#0B0F19] text-white shadow-xl ring-1 ring-[#00A86B]/40 lg:-translate-y-2"
                                        : "border border-gray-200 bg-white shadow-sm"
                                        }`}
                                >
                                    {featured && (
                                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#00A86B] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                                            Most popular
                                        </span>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#00A86B]">{plan.name}</h3>
                                        {isCurrent && (
                                            <span className="rounded-full bg-[#00A86B]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#00A86B]">
                                                YOUR PLAN
                                            </span>
                                        )}
                                    </div>

                                    <p className={`mt-2 min-h-[32px] text-xs ${featured ? "text-zinc-400" : "text-gray-500"}`}>
                                        {plan.description}
                                    </p>

                                    <div className="mt-6 min-h-[84px]">
                                        {plan.isFree ? (
                                            <>
                                                <span className="text-4xl font-extrabold tracking-tight">Free</span>
                                                <p className={`mt-1 text-[11px] ${featured ? "text-zinc-400" : "text-gray-400"}`}>
                                                    No card required
                                                </p>
                                            </>
                                        ) : price ? (
                                            <>
                                                <span className="text-4xl font-extrabold tracking-tight">
                                                    {formatMoney(displayKobo, plan.currency)}
                                                </span>
                                                <span className={`text-sm ${featured ? "text-zinc-400" : "text-gray-400"}`}> / month</span>

                                                <p className={`mt-1 text-[11px] ${featured ? "text-zinc-400" : "text-gray-400"}`}>
                                                    {billingInterval === "year"
                                                        ? `${formatMoney(price.amountKobo, plan.currency)} billed yearly${saving ? ` · save ${saving}%` : ""
                                                        }`
                                                        : "Billed monthly"}
                                                </p>
                                            </>
                                        ) : (
                                            <span className={`text-sm font-medium ${featured ? "text-zinc-400" : "text-gray-400"}`}>
                                                {billingInterval === "year" ? "Yearly billing unavailable" : "Monthly billing unavailable"}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => handleChoose(plan)}
                                        disabled={btn.disabled || !!checkingOutSlug}
                                        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${featured
                                            ? "bg-[#00A86B] text-white hover:opacity-90"
                                            : plan.isFree
                                                ? "border border-gray-200 bg-white text-[#0B0F19] hover:bg-gray-50"
                                                : "bg-[#0B0F19] text-white hover:bg-zinc-800"
                                            }`}
                                    >
                                        {btn.busy && <Loader2 size={15} className="animate-spin" />}
                                        {btn.label}
                                    </button>

                                    <ul className={`mt-7 space-y-3 border-t pt-7 text-sm ${featured ? "border-white/10" : "border-gray-100"}`}>
                                        {FEATURES.map((f) => {
                                            const r = f.resolve(entitlements);
                                            return (
                                                <li
                                                    key={f.id}
                                                    className={`flex items-start gap-2.5 ${r.on ? (featured ? "text-zinc-200" : "text-zinc-700") : "text-zinc-400 line-through decoration-zinc-300"
                                                        }`}
                                                >
                                                    {r.on ? (
                                                        <Check size={16} className="mt-0.5 shrink-0 text-[#00A86B]" />
                                                    ) : (
                                                        <X size={16} className="mt-0.5 shrink-0 text-zinc-300" />
                                                    )}
                                                    <span>{r.text}</span>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            );
                        })
                    )}
                </section>

                {/* TRUST STRIP */}
                <section className="mx-auto grid max-w-5xl grid-cols-1 gap-4 px-6 pb-16 sm:grid-cols-3">
                    {[
                        [ShieldCheck, "Verified jobs", "Every role is reviewed before it reaches you."],
                        [Zap, "Apply faster", "Advanced filters and user-controlled bulk applications."],
                        [Sparkles, "Stay in the loop", "Job alerts that match your profile."],
                    ].map(([Icon, title, text]) => (
                        <div key={title} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                            <div className="rounded-lg bg-[#00A86B]/10 p-2.5 text-[#00A86B]">
                                <Icon size={18} />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-[#0B0F19]">{title}</h4>
                                <p className="mt-0.5 text-xs text-gray-500">{text}</p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* COMPARISON TABLE (built from the same plans) */}
                {!loading && !error && plans.length > 0 && (
                    <section className="mx-auto max-w-5xl px-6 pb-16">
                        <h2 className="mb-6 text-center text-2xl font-bold text-[#0B0F19]">Compare plans</h2>

                        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
                            <table className="w-full min-w-[560px] text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-[#F8FAFC]">
                                        <th className="p-4 text-left font-semibold text-zinc-500">Feature</th>
                                        {plans.map((plan) => (
                                            <th
                                                key={plan.slug}
                                                className={`p-4 font-bold ${plan.slug === highlightSlug ? "text-[#00A86B]" : "text-[#0B0F19]"}`}
                                            >
                                                {plan.name}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {FEATURES.map((f) => (
                                        <tr key={f.id} className="border-b border-gray-50 last:border-0">
                                            <td className="p-4 font-medium text-zinc-700">{f.label}</td>
                                            {plans.map((plan) => (
                                                <td key={plan.slug} className="p-4 text-center">
                                                    <Cell value={f.resolve(plan.entitlements || {}).cell} />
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
                <section className="mx-auto max-w-3xl px-6 pb-16">
                    <h2 className="mb-6 text-center text-2xl font-bold text-[#0B0F19]">Frequently asked questions</h2>

                    <div className="space-y-3">
                        {faqs.map(([question, answer], index) => (
                            <div key={question} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                <button
                                    onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                                    className="flex w-full items-center justify-between gap-4 p-5 text-left text-sm font-semibold text-[#0B0F19]"
                                >
                                    {question}
                                    <ChevronDown
                                        size={18}
                                        className={`shrink-0 text-gray-400 transition-transform ${openFaq === index ? "rotate-180" : ""}`}
                                    />
                                </button>
                                {openFaq === index && <p className="-mt-1 px-5 pb-5 text-sm text-gray-500">{answer}</p>}
                            </div>
                        ))}
                    </div>
                </section>

                {/* FINAL CTA (guests only) */}
                {!isLoggedIn && (
                    <section className="px-6 pb-20">
                        <div className="mx-auto max-w-5xl rounded-3xl bg-[#0B0F19] px-8 py-12 text-center">
                            <h2 className="text-2xl font-extrabold text-white md:text-3xl">Ready to land your next role?</h2>
                            <p className="mt-2 text-sm text-zinc-400">Create your free account in minutes. Upgrade whenever you like.</p>
                            <button
                                // onClick={() => navigate("/signup")}
                                onClick={() =>
                                    // window.location.assign("https://signup.com.ng")
                                    handleGoogleLogin
                                }
                                className="mt-6 rounded-lg bg-[#00A86B] px-8 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90"
                            >
                                Create free account
                            </button>
                        </div>
                    </section>
                )}
            </main>

            {conflict && (
                <ActiveCheckoutModal
                    wantedPlan={conflict.plan}
                    pending={conflict.pending}
                    submitting={checkingOutSlug === conflict.plan.slug}
                    error={notice}
                    onClose={() => {
                        setConflict(null);
                        setNotice("");
                    }}
                    onContinue={() => {
                        const url = conflict.pending.checkoutUrl;
                        if (url && url.startsWith("https://")) window.location.assign(url);
                    }}
                    // onSwitch={() => startCheckout(conflict.plan, undefined, { replacePending: true })}
                    onSwitch={() =>
                        startCheckout(conflict.plan, undefined, {
                            replacePending: true,
                            intervalUnit: conflict.intervalUnit || billingInterval,
                        })
                    }
                />
            )}

            {phoneModalPlan && (
                <PhoneModal
                    plan={phoneModalPlan}
                    error={phoneError}
                    submitting={checkingOutSlug === phoneModalPlan.slug}
                    onSubmit={(phone) => startCheckout(phoneModalPlan, phone)}
                    onClose={() => {
                        setPhoneModalPlan(null);
                        setPhoneError("");
                    }}
                />
            )}

            <Footer />
        </React.Fragment>
    );
}

// Updating Pricing Page UI

// // Integrating the backend Pricing endpoints

// import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   Check,
//   X,
//   Sparkles,
//   ShieldCheck,
//   Zap,
//   ChevronDown,
// } from "lucide-react";

// import Navbar from "../Navbar";
// import Footer from "../Footer";
// import { getSubscriptionPlans } from "../../api/subscripions";

// const HIGHLIGHT_SLUG = "intermediate";

// const FAQS = [
//   [
//     "Can I switch plans later?",
//     "Yes. You can upgrade or change your plan at any time from your account.",
//   ],
//   [
//     "What do I save by paying yearly?",
//     "Yearly savings depend on the prices configured for each plan.",
//   ],
//   [
//     "Do I need a plan to create a CV?",
//     "No. CV creation is free on every plan, including Free.",
//   ],
//   [
//     "Can I apply for jobs on the Free plan?",
//     "Free users can explore verified job listings, but a paid subscription is required to access full job details and apply.",
//   ],
// ];

// // const FEATURE_LABELS = {
// //   canViewEmployerIdentity: "View employer identity and full job details",
// //   canApplyToJobs: "Apply to jobs",
// //   canUseAdvancedFilters: "Advanced job filters",
// //   canBatchApply: "User-controlled bulk applications",
// // };

// const FEATURE_LABELS = {
//   fullJobInformation: "View employer identity and full job details",
//   applyToAllJobs: "Apply to jobs",
//   advancedFilters: "Advanced job filters",
//   bulkApplications: "User-controlled bulk applications",
// };

// const formatMoney = (amountKobo, currency = "NGN") => {
//   return new Intl.NumberFormat("en-NG", {
//     style: "currency",
//     currency,
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }).format(amountKobo / 100);
// };

// const getPrice = (plan, interval) => {
//   if (plan.isFree) return null;

//   return (
//     plan.prices?.find(
//       (price) =>
//         price.intervalUnit === interval &&
//         price.intervalCount === 1
//     ) || null
//   );
// };

// const getSavingPercent = (plan) => {
//   const monthly = getPrice(plan, "month");
//   const yearly = getPrice(plan, "year");

//   if (!monthly || !yearly || monthly.amountKobo <= 0) return null;

//   const annualMonthlyEquivalent = monthly.amountKobo * 12;

//   return Math.round(
//     ((annualMonthlyEquivalent - yearly.amountKobo) /
//       annualMonthlyEquivalent) *
//       100
//   );
// };

// const getFeatures = (plan) => {
//   const entitlements = plan.entitlements || {};
//   const features = ["Free CV creation"];

//   const notificationLimit = entitlements.dailyJobNotificationsLimit;

//   if (Number.isFinite(notificationLimit)) {
//     features.push(
//       `${notificationLimit * 7} job notifications per week`
//     );
//   }

//   Object.entries(FEATURE_LABELS).forEach(([key, label]) => {
//     if (entitlements[key]) {
//       features.push(label);
//     }
//   });

//   if (
//     entitlements.canBatchApply &&
//     Number.isFinite(entitlements.batchApplicationLimit)
//   ) {
//     features.push(
//       `Up to ${entitlements.batchApplicationLimit} applications per batch`
//     );
//   }

//   return features;
// };

// const getComparisonValue = (plan, key) => {
//   const entitlements = plan.entitlements || {};

//   if (key === "cv") return true;

//   if (key === "notifications") {
//     const limit = entitlements.dailyJobNotificationsLimit;

//     return Number.isFinite(limit)
//       ? `${limit * 7} / week`
//       : "Not included";
//   }

//   if (key === "bulk") {
//     return entitlements.canBatchApply === true;
//   }

//   return entitlements[key] === true;
// };

// const Cell = ({ value }) =>
//   value === true ? (
//     <Check size={16} className="mx-auto text-[#00A86B]" />
//   ) : value === false ? (
//     <X size={16} className="mx-auto text-zinc-300" />
//   ) : (
//     <span className="text-xs font-medium text-zinc-600">
//       {value}
//     </span>
//   );

// export default function PricingPage() {
//   const navigate = useNavigate();

//   const [interval, setInterval] = useState("month");
//   const [openFaq, setOpenFaq] = useState(0);

//   const [plans, setPlans] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let mounted = true;

//     const loadPlans = async () => {
//       try {
//         setLoading(true);
//         setError("");

//         const response = await getSubscriptionPlans();

//         if (!response.success) {
//           throw new Error("Unable to load subscription plans.");
//         }

//         if (mounted) {
//           setPlans(response.plans || []);
//         }
//       } catch (err) {
//         if (mounted) {
//           setError(err.message || "Failed to load subscription plans.");
//         }
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     };

//     loadPlans();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   const comparisonRows = useMemo(
//     () => [
//       ["CV creation", "cv"],
//       ["Job notifications", "notifications"],
//       ["Full job information", "canViewEmployerIdentity"],
//       ["Apply to jobs", "canApplyToJobs"],
//       ["Advanced filters", "canUseAdvancedFilters"],
//       ["Bulk applications", "bulk"],
//     ],
//     []
//   );

//   const choose = (plan) => {
//     const selectedPrice = getPrice(plan, interval);

//     if (!plan.isFree && !selectedPrice) return;

//     const query = new URLSearchParams({
//       plan: plan.slug,
//     });

//     if (!plan.isFree) {
//       query.set("interval", interval);
//     }

//     navigate(
//       plan.isFree
//         ? "/signup"
//         : `/signup?${query.toString()}`
//     );
//   };

//   return (
//     <React.Fragment>
//       <Navbar />

//       <main className="font-sans text-black bg-[#F8FAFC]">
//         {/* HERO */}
//         <section className="px-6 pt-16 pb-10 text-center max-w-3xl mx-auto">
//           <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-[#00A86B]/10 text-[#064E3B] px-3 py-1 rounded-full">
//             <Sparkles size={12} /> Pricing
//           </span>

//           <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-[#0B0F19]">
//             Find the plan that gets you hired faster
//           </h1>

//           <p className="mt-4 text-gray-500 text-base md:text-lg">
//             Start free, upgrade when you are ready to apply to every verified job.
//           </p>

//           {/* BILLING TOGGLE */}
//           <div className="mt-8 inline-flex items-center bg-white border border-gray-200 rounded-full p-1 shadow-sm">
//             {[
//               ["month", "Monthly"],
//               ["year", "Yearly"],
//             ].map(([key, label]) => (
//               <button
//                 key={key}
//                 onClick={() => setInterval(key)}
//                 className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
//                   interval === key
//                     ? "bg-[#00A86B] text-white"
//                     : "text-zinc-500 hover:text-black"
//                 }`}
//               >
//                 {label}
//               </button>
//             ))}
//           </div>
//         </section>

//         {/* PLAN CARDS */}
//         <section className="px-6 pb-16 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//           {loading ? (
//             <div className="col-span-full py-12 text-center text-gray-500">
//               Loading subscription plans...
//             </div>
//           ) : error ? (
//             <div className="col-span-full py-12 text-center">
//               <p className="text-red-600 text-sm">{error}</p>
//               <button
//                 onClick={() => window.location.reload()}
//                 className="mt-3 text-sm font-semibold text-[#00A86B]"
//               >
//                 Try again
//               </button>
//             </div>
//           ) : plans.length === 0 ? (
//             <div className="col-span-full py-12 text-center text-gray-500">
//               No subscription plans are currently available.
//             </div>
//           ) : (
//             plans.map((plan) => {
//               const featured = plan.slug === HIGHLIGHT_SLUG;
//               const price = getPrice(plan, interval);
//               const saving = getSavingPercent(plan);
//               const features = getFeatures(plan);
//               const unavailable = !plan.isFree && !price;

//               return (
//                 <div
//                   key={plan._id || plan.slug}
//                   className={`relative bg-white rounded-2xl p-6 flex flex-col shadow-sm transition-all hover:shadow-md ${
//                     featured
//                       ? "border-2 border-[#00A86B] ring-4 ring-[#00A86B]/10 lg:-translate-y-2"
//                       : "border border-gray-200"
//                   }`}
//                 >
//                   {featured && (
//                     <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00A86B] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
//                       Most popular
//                     </span>
//                   )}

//                   <h3 className="text-sm font-bold uppercase tracking-wider text-[#00A86B]">
//                     {plan.name}
//                   </h3>

//                   <p className="mt-2 text-xs text-gray-500 min-h-[32px]">
//                     {plan.description}
//                   </p>

//                   <div className="mt-5">
//                     {plan.isFree ? (
//                       <span className="text-4xl font-extrabold text-[#0B0F19]">
//                         Free
//                       </span>
//                     ) : price ? (
//                       <>
//                         <span className="text-4xl font-extrabold text-[#0B0F19] tracking-tight">
//                           {formatMoney(price.amountKobo, plan.currency)}
//                         </span>

//                         <span className="text-sm text-gray-400">
//                           {" "}/ {interval}
//                         </span>

//                         <p className="mt-1 text-[11px] text-gray-400 min-h-[16px]">
//                           {interval === "year"
//                             ? saving !== null
//                               ? `${saving}% cheaper than paying monthly`
//                               : "Billed yearly"
//                             : "Billed monthly"}
//                         </p>
//                       </>
//                     ) : (
//                       <span className="text-sm font-medium text-gray-400">
//                         {interval === "year"
//                           ? "Yearly billing unavailable"
//                           : "Monthly billing unavailable"}
//                       </span>
//                     )}
//                   </div>

//                   <button
//                     onClick={() => choose(plan)}
//                     disabled={unavailable}
//                     className={`mt-6 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
//                       featured || plan.slug === "advance"
//                         ? "bg-[#00A86B] text-white hover:opacity-90"
//                         : "bg-[#0B0F19] text-white hover:bg-zinc-800"
//                     }`}
//                   >
//                     {plan.isFree
//                       ? "Get started free"
//                       : unavailable
//                         ? "Unavailable"
//                         : `Choose ${plan.name}`}
//                   </button>

//                   <ul className="mt-6 pt-6 border-t border-gray-100 space-y-3 text-sm text-zinc-700">
//                     {features.map((feature) => (
//                       <li
//                         key={feature}
//                         className="flex items-start gap-2.5"
//                       >
//                         <Check
//                           size={16}
//                           className="mt-0.5 shrink-0 text-[#00A86B]"
//                         />
//                         <span>{feature}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               );
//             })
//           )}
//         </section>

//         {/* TRUST STRIP */}
//         <section className="px-6 pb-16 max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
//           {[
//             [
//               ShieldCheck,
//               "Verified jobs",
//               "Apply with confidence to checked listings.",
//             ],
//             [
//               Zap,
//               "Apply faster",
//               "Advanced filters and user-controlled bulk applications.",
//             ],
//             [
//               Sparkles,
//               "Stay in the loop",
//               "Job alerts that match your profile.",
//             ],
//           ].map(([Icon, title, text]) => (
//             <div
//               key={title}
//               className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl p-5 shadow-sm"
//             >
//               <div className="p-2.5 bg-[#00A86B]/10 text-[#00A86B] rounded-lg">
//                 <Icon size={18} />
//               </div>

//               <div>
//                 <h4 className="font-bold text-sm text-[#0B0F19]">
//                   {title}
//                 </h4>
//                 <p className="text-xs text-gray-500 mt-0.5">
//                   {text}
//                 </p>
//               </div>
//             </div>
//           ))}
//         </section>

//         {/* COMPARISON TABLE */}
//         {!loading && !error && plans.length > 0 && (
//           <section className="px-6 pb-16 max-w-5xl mx-auto">
//             <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">
//               Compare plans
//             </h2>

//             <div className="overflow-x-auto bg-white border border-gray-200 rounded-2xl shadow-sm">
//               <table className="w-full text-sm min-w-[560px]">
//                 <thead>
//                   <tr className="border-b border-gray-100 bg-[#F8FAFC]">
//                     <th className="text-left p-4 font-semibold text-zinc-500">
//                       Feature
//                     </th>

//                     {plans.map((plan) => (
//                       <th
//                         key={plan.slug}
//                         className={`p-4 font-bold ${
//                           plan.slug === HIGHLIGHT_SLUG
//                             ? "text-[#00A86B]"
//                             : "text-[#0B0F19]"
//                         }`}
//                       >
//                         {plan.name}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {comparisonRows.map(([label, key]) => (
//                     <tr
//                       key={key}
//                       className="border-b border-gray-50 last:border-0"
//                     >
//                       <td className="p-4 text-zinc-700 font-medium">
//                         {label}
//                       </td>

//                       {plans.map((plan) => (
//                         <td
//                           key={plan.slug}
//                           className="p-4 text-center"
//                         >
//                           <Cell
//                             value={getComparisonValue(plan, key)}
//                           />
//                         </td>
//                       ))}
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </section>
//         )}

//         {/* FAQ */}
//         <section className="px-6 pb-16 max-w-3xl mx-auto">
//           <h2 className="text-2xl font-bold text-[#0B0F19] text-center mb-6">
//             Frequently asked questions
//           </h2>

//           <div className="space-y-3">
//             {FAQS.map(([question, answer], index) => (
//               <div
//                 key={question}
//                 className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
//               >
//                 <button
//                   onClick={() =>
//                     setOpenFaq(openFaq === index ? -1 : index)
//                   }
//                   className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold text-sm text-[#0B0F19]"
//                 >
//                   {question}

//                   <ChevronDown
//                     size={18}
//                     className={`shrink-0 text-gray-400 transition-transform ${
//                       openFaq === index ? "rotate-180" : ""
//                     }`}
//                   />
//                 </button>

//                 {openFaq === index && (
//                   <p className="px-5 pb-5 -mt-1 text-sm text-gray-500">
//                     {answer}
//                   </p>
//                 )}
//               </div>
//             ))}
//           </div>
//         </section>

//         {/* FINAL CTA */}
//         <section className="px-6 pb-20">
//           <div className="max-w-5xl mx-auto bg-[#0B0F19] rounded-3xl px-8 py-12 text-center">
//             <h2 className="text-2xl md:text-3xl font-extrabold text-white">
//               Ready to land your next role?
//             </h2>

//             <p className="mt-2 text-zinc-400 text-sm">
//               Create your free account in minutes. Upgrade whenever you like.
//             </p>

//             <button
//               onClick={() => navigate("/signup")}
//               className="mt-6 bg-[#00A86B] hover:opacity-90 text-white font-semibold text-sm px-8 py-3 rounded-lg transition-colors"
//             >
//               Create free account
//             </button>
//           </div>
//         </section>
//       </main>

//       <Footer />
//     </React.Fragment>
//   );
// }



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