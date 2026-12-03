import React, { useEffect, useState, useRef } from 'react';
import {
    Briefcase, Users, PenLine, BarChart2, BadgeCheck,
    Bell, ArrowRight, CheckCircle, Zap, ArrowDown,
    Building2, Trash2, Eye, CheckCircle2, ShieldCheck, AlertCircle
} from 'lucide-react';
import { handleBackToJobs } from '../utils/AuthenticationUtilities';
import { useNavigate } from 'react-router-dom';
import useEmployerVerification from '../hooks/UseEmployerVerification';

const STEPS = [
    {
        n: '01',
        title: 'Verify your identity',
        body: "Upload a government ID that shows your face and address, plus a quick selfie. This keeps job seekers safe from fake employers.",
    },
    {
        n: '02',
        title: 'Set up your company',
        body: "Add your company name, size, and industry. It takes two minutes and makes your listings more credible to candidates.",
    },
    {
        n: '03',
        title: 'Post your first role',
        body: "Write the job title, describe what you need, set your requirements. Your listing goes live in under three minutes.",
    },
];

const HONEST_NOTES = [
    "Your account gains a new mode. You'll still be able to browse and apply to jobs as a seeker. We let you switch between both.",
    "Your documents are stored privately. Only authorized HR Nexus staff can view them, and they are used only to verify you.",
    "You can start posting as soon as your verification is approved. We'll email you and notify you in the app.",
    "Changed your mind later? You can revert to a seeker-only account anytime from your account settings.",
];

const UNLOCK_SECONDARY = [
    {
        Icon: BarChart2,
        title: 'Application analytics',
        body: "See how many people opened your listing, how many applied, and how fast the numbers are moving per role.",
        color: '#14b8a6',
        bg: '#f0fdfa',
    },
    {
        Icon: BadgeCheck,
        title: 'Verified employer badge',
        body: "Once your company is verified, a badge appears on every listing you post. Candidates trust verified employers more.",
        color: '#8b5cf6',
        bg: '#f5f3ff',
    },
    {
        Icon: Bell,
        title: 'Real-time notifications',
        body: "Get alerted the moment a candidate applies. No checking back manually, no delays between application and alert.",
        color: '#ec4899',
        bg: '#fdf2f8',
    },
];

// ─── Component ────────────────────────────────────────────────────────────────

// export default function BecomeAnEmployer({ onConfirm, onCancel }) {
//     const [loading, setLoading] = useState(false);
//     const [userLoading, setUserLoading] = useState(true);
//     const [currentUser, setCurrentUser] = useState(null);
//     const [error, setError] = useState('');
//     const navigate = useNavigate();
//     const [redirecting, setRedirecting] = useState(false);
//     const [redirectCountdown, setRedirectCountdown] = useState(4);
//     const intervalRef = useRef(null);
//     const verification = useEmployerVerification();

//     const BASE_URL = import.meta.env.VITE_BASE_URL;
//     console.log(BASE_URL);


//     // useEffect(() => {
//     //     const fetchAuthenticatedUser = async () => {
//     //         try {
//     //             setUserLoading(true);
//     //             setError('');

//     //             const response = await fetch(
//     //                 `${BASE_URL}/auth/me`,
//     //                 {
//     //                     method: 'GET',
//     //                     credentials: 'include',
//     //                 }
//     //             );

//     //             const data = await response.json();

//     //             if (!response.ok) {
//     //                 throw new Error(data?.message || 'Unable to fetch your account information.');
//     //             }

//     //             const isEmployer = data.user.roles?.includes("employer");

//     //             if (isEmployer) {
//     //                 setRedirecting(true);
//     //                 setRedirectCountdown(10);

//     //                 let countdown = 10;

//     //                 const countdownInterval = setInterval(() => {
//     //                     countdown -= 1;
//     //                     setRedirectCountdown(countdown);

//     //                     if (countdown <= 0) {
//     //                         clearInterval(countdownInterval);
//     //                         navigate('/employer', { replace: true });
//     //                     }
//     //                 }, 1000);

//     //                 return () => clearInterval(countdownInterval);
//     //             }


//     //             setCurrentUser(data.user);
//     //         } catch (error) {
//     //             console.error('Error fetching authenticated user:', error);

//     //             setError(
//     //                 error.message || 'Unable to load your account information.'
//     //             );
//     //         } finally {
//     //             setUserLoading(false);
//     //         }
//     //     };

//     //     fetchAuthenticatedUser();
//     // }, []);


//     useEffect(() => {
//         const fetchAuthenticatedUser = async () => {
//             try {
//                 setUserLoading(true);
//                 setError('');

//                 const response = await fetch(`${BASE_URL}/auth/me`, {
//                     method: 'GET',
//                     credentials: 'include',
//                 });
//                 const data = await response.json();

//                 if (!response.ok) {
//                     throw new Error(data?.message || 'Unable to fetch your account information.');
//                 }

//                 if (data.user.roles?.includes('employer')) {
//                     setRedirecting(true);
//                     let countdown = 10;
//                     setRedirectCountdown(countdown);

//                     intervalRef.current = setInterval(() => {
//                         countdown -= 1;
//                         setRedirectCountdown(countdown);
//                         if (countdown <= 0) {
//                             clearInterval(intervalRef.current);
//                             navigate('/employer', { replace: true });
//                         }
//                     }, 1000);
//                     return;
//                 }

//                 setCurrentUser(data.user);
//             } catch (err) {
//                 console.error('Error fetching authenticated user:', err);
//                 setError(err.message || 'Unable to load your account information.');
//             } finally {
//                 setUserLoading(false);
//             }
//         };

//         fetchAuthenticatedUser();
//         return () => clearInterval(intervalRef.current); // the old cleanup never ran
//     }, []);


//     // Documents already submitted and waiting? Go straight to the status page.
//     useEffect(() => {
//         if (verification.verification?.status === 'pending') {
//             navigate('/dashboard/become-employer/status', { replace: true });
//         }
//     }, [verification.verification, navigate]);

//     const displayName = currentUser?.fullName || 'Your Account';

//     const initial = displayName.charAt(0).toUpperCase();

//     const handleStart = () => navigate('/dashboard/become-employer/verify');


// export default function BecomeAnEmployer() {
//     const [userLoading, setUserLoading] = useState(true);
//     const [currentUser, setCurrentUser] = useState(null);
//     const [error, setError] = useState('');
//     const navigate = useNavigate();
//     const [redirecting, setRedirecting] = useState(false);
//     const [redirectCountdown, setRedirectCountdown] = useState(10);
//     const intervalRef = useRef(null);
//     const verification = useEmployerVerification();

//     const BASE_URL = import.meta.env.VITE_BASE_URL;

//     useEffect(() => {
//         const fetchAuthenticatedUser = async () => {
//             try {
//                 setUserLoading(true);
//                 setError('');

//                 const response = await fetch(`${BASE_URL}/auth/me`, {
//                     method: 'GET',
//                     credentials: 'include',
//                 });
//                 const data = await response.json();

//                 if (!response.ok) {
//                     throw new Error(data?.message || 'Unable to fetch your account information.');
//                 }

//                 if (data.user.roles?.includes('employer')) {
//                     setRedirecting(true);
//                     let countdown = 10;
//                     setRedirectCountdown(countdown);

//                     intervalRef.current = setInterval(() => {
//                         countdown -= 1;
//                         setRedirectCountdown(countdown);
//                         if (countdown <= 0) {
//                             clearInterval(intervalRef.current);
//                             navigate('/employer', { replace: true });
//                         }
//                     }, 1000);
//                     return;
//                 }

//                 setCurrentUser(data.user);
//             } catch (err) {
//                 console.error('Error fetching authenticated user:', err);
//                 setError(err.message || 'Unable to load your account information.');
//             } finally {
//                 setUserLoading(false);
//             }
//         };

//         fetchAuthenticatedUser();
//         return () => clearInterval(intervalRef.current); // the old cleanup never ran
//     }, []);

//     // Documents already submitted and waiting? Go straight to the status page.
//     useEffect(() => {
//         if (verification.verification?.status === 'pending') {
//             navigate('dashboard/become-employer/status', { replace: true });
//         }
//     }, [verification.verification, navigate]);

//     const displayName = currentUser?.fullName || 'Your Account';
//     const initial = displayName.charAt(0).toUpperCase();

//     const handleStart = () => navigate('/dashboard/become-employer/pay');

//     const handleConfirm = async () => {
//         try {
//             setLoading(true);
//             setError('');

//             const response = await fetch(
//                 `${BASE_URL}/users/me/upgrade-to-employer`,
//                 {
//                     method: 'PATCH',
//                     credentials: 'include',
//                     headers: {
//                         'Content-Type': 'application/json',
//                     },
//                     body: JSON.stringify({
//                         role: 'employer',
//                     }),
//                 }
//             );

//             const data = await response.json();

//             console.log('Upgrade response:', data);

//             if (!response.ok) {
//                 throw new Error(
//                     data?.message || 'Failed to upgrade your account.'
//                 );
//             }

//             await onConfirm?.(data);

//         } catch (error) {
//             console.error('Employer upgrade error:', error);

//             setError(
//                 error.message || 'Something went wrong while upgrading your account.'
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

export default function BecomeAnEmployer() {
    const [userLoading, setUserLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [error, setError] = useState('');
    const [starting, setStarting] = useState(false); // NEW: true while we call the backend
    const navigate = useNavigate();
    const [redirecting, setRedirecting] = useState(false);
    const [redirectCountdown, setRedirectCountdown] = useState(10);
    const intervalRef = useRef(null);
    const verification = useEmployerVerification();

    const BASE_URL = import.meta.env.VITE_BASE_URL;

    useEffect(() => {
        const fetchAuthenticatedUser = async () => {
            try {
                setUserLoading(true);
                setError('');

                const response = await fetch(`${BASE_URL}/auth/me`, {
                    method: 'GET',
                    credentials: 'include',
                });
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data?.message || 'Unable to fetch your account information.');
                }

                if (data.user.roles?.includes('employer')) {
                    setRedirecting(true);
                    let countdown = 10;
                    setRedirectCountdown(countdown);

                    intervalRef.current = setInterval(() => {
                        countdown -= 1;
                        setRedirectCountdown(countdown);
                        if (countdown <= 0) {
                            clearInterval(intervalRef.current);
                            navigate('/employer', { replace: true });
                        }
                    }, 1000);
                    return;
                }

                setCurrentUser(data.user);
            } catch (err) {
                console.error('Error fetching authenticated user:', err);
                setError(err.message || 'Unable to load your account information.');
            } finally {
                setUserLoading(false);
            }
        };

        fetchAuthenticatedUser();
        return () => clearInterval(intervalRef.current);
    }, []);

    // Documents already submitted and waiting? Go straight to the status page.
    useEffect(() => {
        if (verification.verification?.status === 'pending') {
            navigate('/dashboard/become-employer/status', { replace: true }); // leading slash fixed
        }
    }, [verification.verification, navigate]);

    const displayName = currentUser?.fullName || 'Your Account';
    const initial = displayName.charAt(0).toUpperCase();

    // Ask OUR backend to start (or reuse) the payment, then send the user to Payvessel.
    // const handleStart = async () => {
    //     if (starting) return; // ignore double clicks
    //     try {
    //         setStarting(true);
    //         setError('');

    //         const response = await fetch(`${BASE_URL}/payments/employer-verification`, {
    //             method: 'POST',
    //             credentials: 'include',
    //             headers: { 'Content-Type': 'application/json' },
    //         });
    //         const data = await response.json();

    //         if (!response.ok) {
    //             throw new Error(data?.message || 'Could not start your payment. Please try again.');
    //         }

    //         // Already paid earlier: skip payment, go straight to uploading documents.
    //         if (data.alreadyPaid) {
    //             navigate('/dashboard/become-employer/verify');
    //             return;
    //         }

    //         if (!data.checkoutUrl) {
    //             throw new Error('Payment link was not returned. Please try again.');
    //         }

    //         // Remember the reference so the return page can poll /:reference/status.
    //         sessionStorage.setItem('employerPaymentRef', data.payment.reference);
    //         window.location.href = data.checkoutUrl;
    //     } catch (err) {
    //         console.error('Payment start error:', err);
    //         setError(err.message || 'Something went wrong. Please try again.');
    //         setStarting(false); // only reset on failure; on success the page is leaving
    //     }
    // };

    const handleStart = () => navigate('/dashboard/become-employer/pay');


    const startDisabled = userLoading || starting || verification.attemptsLeft === 0;
    const startLabel = starting ? 'Starting payment…' : 'Start verification';

    const dsp = {
        fontFamily: "'Plus Jakarta Sans', sans-serif"
    };

    if (redirecting) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center px-4 py-10">
                <div className="relative w-full max-w-md">

                    {/* Ambient glow */}
                    <div className="absolute -inset-4 bg-emerald-500/10 blur-3xl rounded-full" />

                    <div className="relative bg-zinc-950 border border-emerald-500/20 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-emerald-950/20 text-center">

                        {/* Success Icon */}
                        <div className="mx-auto mb-6 relative w-20 h-20 flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full bg-emerald-500/10 animate-pulse" />

                            <div className="relative w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                                <CheckCircle2
                                    size={34}
                                    className="text-emerald-400"
                                    strokeWidth={2}
                                />
                            </div>
                        </div>

                        {/* Heading */}
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            You're already an employer!
                        </h2>

                        {/* Message */}
                        <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                            Your account already has employer access.
                            <span className="text-zinc-200 font-medium">
                                {' '}We're taking you straight to your Employer Portal.
                            </span>
                        </p>

                        {/* Redirect Indicator */}
                        <div className="mt-8 rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5">

                            <div className="flex items-center justify-center gap-2 text-sm text-zinc-400">
                                <ShieldCheck
                                    size={16}
                                    className="text-emerald-400"
                                />

                                <span>
                                    Redirecting securely in
                                </span>

                                <span className="text-emerald-400 font-bold tabular-nums">
                                    {redirectCountdown}s
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className="mt-4 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-linear"
                                    // style={{
                                    //     width: `${((4 - redirectCountdown) / 4) * 100}%`
                                    // }}
                                    style={{ width: `${((10 - redirectCountdown) / 10) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Destination */}
                        <div className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                            Employer Portal
                            <ArrowRight size={14} />
                        </div>

                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&display=swap');
        .feature-card { transition: box-shadow 0.2s, transform 0.2s; }
        .feature-card:hover { box-shadow: 0 8px 30px rgba(0,0,0,0.08); transform: translateY(-2px); }
      `}</style>

            {/* ── HERO ──────────────────────────────────────────────────────────── */}
            <section
                className="px-6 sm:px-8 py-16 md:py-20"
                style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #111827 65%, #0c1a0e 100%)' }}
            >
                <div className="max-w-5xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">

                        {/* Left: headline + CTAs */}
                        <div>
                            <div
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8"
                                style={{ background: 'rgba(22,163,74,0.12)', border: '1px solid rgba(22,163,74,0.22)' }}
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs font-bold tracking-widest text-green-400">EMPLOYER ACCESS</span>
                            </div>

                            <h1
                                className="text-4xl sm:text-5xl font-black text-white leading-none tracking-tight mb-5"
                                style={dsp}
                            >
                                Post jobs.<br />
                                <span className="text-green-500">Find your hire.</span>
                            </h1>

                            <p className="text-gray-400 text-base sm:text-lg leading-relaxed mb-8 max-w-md">
                                Switch your TalentHubNG account to Employer mode and get everything you need to find, review, and hire workers across Nigeria skilled and unskilled.
                            </p>
                            {verification.verification?.status === 'rejected' && (
                                <div className="mb-4 rounded-xl border border-amber-300/30 bg-amber-500/10 px-4 py-3">
                                    <div className="flex items-start gap-2">
                                        <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-400" />
                                        <div className="text-sm text-amber-100">
                                            <p className="font-semibold">Your last verification was not approved.</p>
                                            {verification.verification.rejectionReason && (
                                                <p className="mt-0.5 text-amber-200/80">Reason: {verification.verification.rejectionReason}</p>
                                            )}
                                            <p className="mt-0.5 text-xs text-amber-200/70">
                                                {verification.attemptsLeft > 0
                                                    ? `You have ${verification.attemptsLeft} ${verification.attemptsLeft === 1 ? 'attempt' : 'attempts'} left.`
                                                    : 'You have used all your attempts. Please contact support.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {error && (
                                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                                    <p className="text-sm font-medium text-red-600">
                                        {error}
                                    </p>
                                </div>
                            )}



                            <div className="flex flex-wrap gap-3">
                                {/* <button
                                    onClick={handleConfirm}
                                    disabled={loading || userLoading}
                                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 cursor-pointer"
                                    style={dsp}
                                >
                                    {loading
                                        ? 'Upgrading your account…'
                                        : userLoading
                                            ? 'Loading your account…'
                                            : 'Yes, make me an employer'}

                                    {!loading && !userLoading && <ArrowRight size={15} />}
                                </button> */}

                                {/* <button
                                    onClick={handleStart}
                                    disabled={userLoading}
                                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 cursor-pointer"
                                    style={dsp}
                                >
                                    {userLoading ? 'Loading your account…' : 'Start verification'}
                                    {!userLoading && <ArrowRight size={15} />}
                                </button> */}
                                <button
                                    onClick={handleStart}
                                    disabled={userLoading || verification.attemptsLeft === 0}
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 cursor-pointer"
                                    style={{ ...dsp, boxShadow: '0 8px 32px rgba(22,163,74,0.3)' }}
                                >
                                    Start verification <ArrowRight size={15} />
                                </button>

                                <button
                                    onClick={handleBackToJobs}
                                    // onClick={onCancel}
                                    className="px-7 py-3.5 text-sm font-semibold text-gray-500 hover:text-white rounded-xl border border-gray-700 hover:border-gray-500 transition-all cursor-pointer"
                                >
                                    Maybe later
                                </button>
                            </div>
                        </div>

                        {/* Right: account upgrade visual */}
                        <div className="hidden lg:block">
                            {/* Before */}
                            <div
                                className="rounded-2xl p-5 mb-3"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
                            >
                                <p className="text-gray-600 text-xs font-semibold tracking-widest mb-3">CURRENT ACCOUNT</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center font-bold text-white shrink-0" style={dsp}>
                                        {initial}
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">{displayName}</div>
                                        <div className="text-xs text-gray-500 mt-0.5">Job Seeker</div>
                                    </div>
                                </div>
                            </div>

                            {/* Arrow connector */}
                            <div className="flex items-center justify-center my-3 gap-3">
                                <div className="flex-1 h-px" style={{ background: 'rgba(22,163,74,0.25)' }} />
                                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0">
                                    <ArrowDown size={14} className="text-white" />
                                </div>
                                <div className="flex-1 h-px" style={{ background: 'rgba(22,163,74,0.25)' }} />
                            </div>

                            {/* After */}
                            <div
                                className="rounded-2xl p-5"
                                style={{ background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.28)' }}
                            >
                                <p className="text-green-500 text-xs font-semibold tracking-widest mb-3">AFTER VERIFICATION</p>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center font-bold text-white shrink-0" style={dsp}>
                                        {initial}
                                    </div>
                                    <div>
                                        <div className="text-sm font-semibold text-white">{displayName}</div>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <BadgeCheck size={12} className="text-green-400" />
                                            <span className="text-xs font-semibold text-green-400">Employer</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2.5">
                                    {[
                                        'Post unlimited job listings',
                                        'Review applicant CVs directly',
                                        'Edit or delete listings anytime',
                                        'Analytics on every role you post',
                                    ].map(perm => (
                                        <div key={perm} className="flex items-center gap-2.5">
                                            <CheckCircle size={12} className="text-green-500 shrink-0" />
                                            <span className="text-xs text-gray-300">{perm}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ── WHAT YOU UNLOCK ───────────────────────────────────────────────── */}
            <section className="px-6 sm:px-8 py-16 bg-white">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-10">
                        <p className="text-green-600 text-xs font-bold tracking-widest mb-2">WHAT YOU UNLOCK</p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900" style={dsp}>
                            Everything you need to hire well.
                        </h2>
                    </div>

                    {/* Asymmetric top row: big left + two stacked right */}
                    <div className="grid lg:grid-cols-3 gap-4 mb-4">

                        {/* Big card */}
                        <div
                            className="feature-card lg:col-span-2 rounded-2xl p-7 bg-gray-900 text-white flex flex-col justify-between"
                            style={{ borderLeft: '4px solid #16a34a', minHeight: '220px' }}
                        >
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center mb-5">
                                    <Briefcase size={18} className="text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2" style={dsp}>Post job listings</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">
                                    Write a role, set your requirements, and publish it to thousands of active job seekers across Nigeria skilled professionals and trade workers alike. Your listing goes live in under 3 minutes once you are verified.
                                </p>
                            </div>
                            <div className="mt-6 flex items-center gap-2 text-green-400 text-xs font-semibold">
                                <Zap size={12} /> Start posting as soon as you are verified.
                            </div>
                        </div>

                        {/* Two stacked smaller cards */}
                        <div className="flex flex-col gap-4">
                            <div
                                className="feature-card rounded-2xl p-5 bg-gray-50 border border-gray-100 flex-1"
                                style={{ borderLeft: '4px solid #6366f1' }}
                            >
                                <div
                                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                                    style={{ background: '#eef2ff' }}
                                >
                                    <Users size={15} style={{ color: '#6366f1' }} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900 mb-1.5" style={dsp}>See every applicant</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Every application includes the candidate's full CV, work history, and verified skill badges. No middleman, no filter.
                                </p>
                            </div>
                            <div
                                className="feature-card rounded-2xl p-5 bg-gray-50 border border-gray-100 flex-1"
                                style={{ borderLeft: '4px solid #f59e0b' }}
                            >
                                <div
                                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                                    style={{ background: '#fffbeb' }}
                                >
                                    <PenLine size={15} style={{ color: '#d97706' }} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900 mb-1.5" style={dsp}>Edit or delete anytime</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">
                                    Update the salary, change requirements, or pull a post down the moment it's filled. Full control, always.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Bottom row: 3 equal */}
                    <div className="grid sm:grid-cols-3 gap-4">
                        {UNLOCK_SECONDARY.map(({ Icon, title, body, color, bg }) => (
                            <div
                                key={title}
                                className="feature-card rounded-2xl p-5 bg-white border border-gray-100"
                            >
                                <div
                                    className="w-9 h-9 rounded-xl flex items-center justify-center mb-4"
                                    style={{ background: bg }}
                                >
                                    <Icon size={15} style={{ color }} />
                                </div>
                                <h3 className="text-sm font-bold text-gray-900 mb-1.5" style={dsp}>{title}</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">{body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── EMPLOYER DASHBOARD PREVIEW ────────────────────────────────────── */}
            <section className="px-6 sm:px-8 py-16" style={{ background: '#f9fafb' }}>
                <div className="max-w-5xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-10 items-center">
                        <div>
                            <p className="text-green-600 text-xs font-bold tracking-widest mb-2">YOUR EMPLOYER DASHBOARD</p>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-4" style={dsp}>
                                One place for every role you manage.
                            </h2>
                            <p className="text-gray-500 text-sm leading-relaxed mb-6">
                                After switching, your dashboard gets a new Employer tab. Everything below lives there clean, in one place, with no extra tabs to open.
                            </p>
                            <div className="space-y-3.5">
                                {[
                                    { Icon: Briefcase, label: 'Active listings', desc: 'All your live and draft job posts in one view.' },
                                    { Icon: Eye, label: 'Listing views', desc: 'See exactly how many candidates opened each role.' },
                                    { Icon: Users, label: 'Applicant pipeline', desc: 'Every person who applied, with their CV attached.' },
                                    { Icon: Trash2, label: 'Full CRUD controls', desc: 'Create, read, update or delete any post instantly.' },
                                    { Icon: BarChart2, label: 'Per-role analytics', desc: 'Application rates, time-to-fill, and drop-off data.' },
                                ].map(({ Icon, label, desc }) => (
                                    <div key={label} className="flex items-start gap-3.5">
                                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
                                            <Icon size={14} className="text-green-600" />
                                        </div>
                                        <div>
                                            <span className="text-sm font-semibold text-gray-900">{label} </span>
                                            <span className="text-sm text-gray-400">— {desc}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Mock dashboard widget */}
                        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                            {/* Mock header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                                <div className="flex items-center gap-2">
                                    <Building2 size={14} className="text-green-600" />
                                    <span className="text-sm font-bold text-gray-900" style={dsp}>My Job Listings</span>
                                </div>
                                <button
                                    onClick={handleStart}
                                    className="text-xs font-semibold px-3 py-1.5 bg-green-600 text-white rounded-lg">
                                    Verify and start Posting Jobs
                                </button>
                            </div>

                            {/* Mock stat row */}
                            <div className="grid grid-cols-3 divide-x divide-gray-100 border-b border-gray-100">
                                {[
                                    { val: '3', label: 'Active' },
                                    { val: '47', label: 'Applicants' },
                                    { val: '312', label: 'Total views' },
                                ].map(s => (
                                    <div key={s.label} className="px-4 py-3 text-center">
                                        <div className="text-lg font-black text-gray-900" style={dsp}>{s.val}</div>
                                        <div className="text-xs text-gray-400">{s.label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Mock listing rows */}
                            <div className="divide-y divide-gray-50">
                                {[
                                    { title: 'Backend Engineer (Node.js)', apps: 18, status: 'Open', days: '2d' },
                                    { title: 'Corporate Driver', apps: 24, status: 'Open', days: '5d' },
                                    { title: 'Kitchen Assistant', apps: 5, status: 'Closed', days: '12d' },
                                ].map(row => (
                                    <div key={row.title} className="flex items-center justify-between px-5 py-3.5">
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-semibold text-gray-800 truncate">{row.title}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">{row.apps} applicants · posted {row.days} ago</p>
                                        </div>
                                        <div className="flex items-center gap-2 ml-3 shrink-0">
                                            <span
                                                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                                                style={{
                                                    background: row.status === 'Open' ? '#f0fdf4' : '#f9fafb',
                                                    color: row.status === 'Open' ? '#15803d' : '#6b7280',
                                                }}
                                            >
                                                {row.status}
                                            </span>
                                            <button className="p-1 text-gray-300 hover:text-gray-500">
                                                <PenLine size={12} />
                                            </button>
                                            <button className="p-1 text-gray-300 hover:text-red-400">
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
            <section className="px-6 sm:px-8 py-16 bg-white">
                <div className="max-w-5xl mx-auto">
                    <div className="mb-10">
                        <p className="text-green-600 text-xs font-bold tracking-widest mb-2">THE PROCESS</p>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900" style={dsp}>
                            Three steps, then you're hiring.
                        </h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {STEPS.map(({ n, title, body }, i) => (
                            <div key={n} className="relative">
                                {/* Connector line (desktop only, between steps) */}
                                {i < STEPS.length - 1 && (
                                    <div
                                        className="hidden md:block absolute top-6 left-full w-full h-px"
                                        style={{
                                            width: 'calc(100% - 3rem)',
                                            left: 'calc(3rem + 0.5rem)',
                                            borderTop: '2px dashed #d1fae5',
                                        }}
                                    />
                                )}
                                <div className="w-12 h-12 rounded-2xl bg-green-600 flex items-center justify-center mb-5 shadow-lg shadow-green-100 relative z-10">
                                    <span className="text-white font-bold text-base" style={dsp}>{n}</span>
                                </div>
                                <h3 className="text-base font-bold text-gray-900 mb-2" style={dsp}>{title}</h3>
                                <p className="text-sm text-gray-500 leading-relaxed">{body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── HONEST NOTES ──────────────────────────────────────────────────── */}
            <section className="px-6 sm:px-8 py-14" style={{ background: '#f9fafb' }}>
                <div className="max-w-5xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-10 items-start">
                        <div>
                            <p className="text-green-600 text-xs font-bold tracking-widest mb-2">GOOD TO KNOW</p>
                            <h2 className="text-2xl font-extrabold text-gray-900 mb-3" style={dsp}>
                                A few honest things<br />before you switch.
                            </h2>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                No surprises, no fine print buried in a modal. Here's exactly what changes when you become an employer on TalentHubNG.
                            </p>
                        </div>
                        <div className="space-y-4">
                            {HONEST_NOTES.map((note, i) => (
                                <div key={i} className="flex items-start gap-3.5">
                                    <div className="w-6 h-6 rounded-full bg-green-50 border border-green-100 flex items-center justify-center shrink-0 mt-0.5">
                                        <CheckCircle size={12} className="text-green-600" />
                                    </div>
                                    <p className="text-sm text-gray-600 leading-relaxed">{note}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── FINAL CTA ─────────────────────────────────────────────────────── */}
            <section className="px-6 sm:px-8 py-16" style={{ background: '#0a0a0a' }}>
                <div className="max-w-5xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-white mb-2" style={dsp}>
                                Ready to post your first job?
                            </h2>
                            <p className="text-sm text-gray-500 max-w-md leading-relaxed">
                                Submit your ID and a selfie. Once our team approves you, your dashboard gets employer controls.                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                            {/* <button
                                onClick={handleStart}
                                disabled={loading}
                                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 cursor-pointer"
                                style={{ ...dsp, boxShadow: '0 8px 32px rgba(22,163,74,0.3)' }}
                            >
                                {loading ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Upgrading…
                                    </>
                                ) : (
                                    <>Start Verification today <ArrowRight size={15} /></>
                                    // <>Confirm & become an employer <ArrowRight size={15} /></>
                                )}
                            </button> */}

                            <button
                                    onClick={handleStart}
                                    disabled={userLoading || verification.attemptsLeft === 0}
                                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-green-600 hover:bg-green-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 cursor-pointer"
                                    style={{ ...dsp, boxShadow: '0 8px 32px rgba(22,163,74,0.3)' }}
                                >
                                    Start verification <ArrowRight size={15} />
                                </button>
                            <button
                                onClick={handleBackToJobs}
                                // onClick={onCancel}
                                className="inline-flex items-center justify-center px-8 py-4 text-sm font-semibold text-gray-500 hover:text-white rounded-xl border border-gray-800 hover:border-gray-600 transition-all cursor-pointer"
                            >
                                Not right now
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
