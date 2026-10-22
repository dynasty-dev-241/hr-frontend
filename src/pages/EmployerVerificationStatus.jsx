// Old One:

// import React, { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { CheckCircle2, Clock, XCircle, Loader2, ArrowRight, FileCheck2 } from 'lucide-react';
// import useEmployerVerification from '../hooks/UseEmployerVerification';
// import { handleBackToJobs } from '../utils/AuthenticationUtilities';

// const dsp = { fontFamily: "'Plus Jakarta Sans', sans-serif" };
// const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL; // optional

// const DOC_LABELS = {
//     idFront: 'ID, front',
//     idBack: 'ID, back',
//     selfie: 'Selfie',
//     proofOfAddress: 'Proof of address',
// };

// function Shell({ children }) {
//     return (
//         <div
//             className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10"
//             style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
//         >
//             <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');`}</style>
//             <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
//                 {children}
//             </div>
//         </div>
//     );
// }

// function Primary({ onClick, children }) {
//     return (
//         <button
//             onClick={onClick}
//             className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-bold text-white hover:bg-green-500"
//             style={dsp}
//         >
//             {children}
//         </button>
//     );
// }

// function Secondary({ onClick, children }) {
//     return (
//         <button
//             onClick={onClick}
//             className="inline-flex items-center justify-center rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-600 hover:border-gray-400"
//         >
//             {children}
//         </button>
//     );
// }

// export default function EmployerVerificationStatus() {
//     const navigate = useNavigate();
//     const location = useLocation();
//     const justSubmitted = Boolean(location.state?.justSubmitted);
//     const { loading, error, isEmployer, attemptsLeft, verification, refetch } =
//         useEmployerVerification();

//     const status = verification?.status;

//     // While under review, quietly re-check so approval shows up without a refresh.
//     useEffect(() => {
//         if (status !== 'pending') return;
//         const id = setInterval(() => refetch({ silent: true }), 30000);
//         return () => clearInterval(id);
//     }, [status, refetch]);

//     if (loading) {
//         return (
//             <Shell>
//                 <div className="flex justify-center">
//                     <Loader2 className="animate-spin text-green-600" />
//                 </div>
//             </Shell>
//         );
//     }

//     if (error) {
//         return (
//             <Shell>
//                 <p className="text-center text-sm text-gray-700">{error}</p>
//                 <div className="mt-5 flex justify-center">
//                     <Primary onClick={() => refetch()}>Try again</Primary>
//                 </div>
//             </Shell>
//         );
//     }

//     // Approved
//     if (isEmployer || status === 'approved') {
//         return (
//             <Shell>
//                 <div className="text-center">
//                     <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
//                         <CheckCircle2 className="text-green-600" size={30} />
//                     </div>
//                     <h1 className="text-2xl font-extrabold text-gray-900" style={dsp}>
//                         You are a verified employer
//                     </h1>
//                     <p className="mt-2 text-sm leading-relaxed text-gray-500">
//                         Your identity has been verified. You can now post jobs and manage applicants.
//                     </p>
//                     <div className="mt-6 flex justify-center">
//                         <Primary onClick={() => navigate('/employer', { replace: true })}>
//                             Go to Employer Portal <ArrowRight size={15} />
//                         </Primary>
//                     </div>
//                 </div>
//             </Shell>
//         );
//     }

//     // Never submitted
//     if (!verification) {
//         return (
//             <Shell>
//                 <div className="text-center">
//                     <h1 className="text-xl font-extrabold text-gray-900" style={dsp}>
//                         You have not started verification
//                     </h1>
//                     <p className="mt-2 text-sm text-gray-500">
//                         Verify your identity to unlock employer tools.
//                     </p>
//                     <div className="mt-6 flex justify-center">
//                         <Primary onClick={() => navigate('/dashboard/become-employer/verify')}>
//                             Start verification <ArrowRight size={15} />
//                         </Primary>
//                     </div>
//                 </div>
//             </Shell>
//         );
//     }

//     // Rejected
//     if (status === 'rejected') {
//         return (
//             <Shell>
//                 <div className="text-center">
//                     <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
//                         <XCircle className="text-red-600" size={30} />
//                     </div>
//                     <h1 className="text-2xl font-extrabold text-gray-900" style={dsp}>
//                         Verification not approved
//                     </h1>
//                 </div>

//                 <div className="mt-5 rounded-xl border-l-4 border-red-500 bg-red-50 p-4">
//                     <p className="text-sm font-semibold text-gray-900">Reason</p>
//                     <p className="mt-1 text-sm text-gray-700">
//                         {verification.rejectionReason || 'The documents could not be verified.'}
//                     </p>
//                 </div>

//                 {attemptsLeft > 0 ? (
//                     <>
//                         <p className="mt-4 text-center text-sm text-gray-500">
//                             You have {attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} left. Use a
//                             well-lit photo with the name, photo and address clearly readable.
//                         </p>
//                         <div className="mt-6 flex justify-center">
//                             <Primary onClick={() => navigate('/dashboard/become-employer/verify')}>
//                                 Submit again <ArrowRight size={15} />
//                             </Primary>
//                         </div>
//                     </>
//                 ) : (
//                     <p className="mt-4 text-center text-sm text-gray-500">
//                         You have used all your attempts.{' '}
//                         {SUPPORT_EMAIL ? (
//                             <>
//                                 Please contact{' '}
//                                 <a className="font-semibold text-green-700" href={`mailto:${SUPPORT_EMAIL}`}>
//                                     {SUPPORT_EMAIL}
//                                 </a>{' '}
//                                 and we will help you.
//                             </>
//                         ) : (
//                             'Please contact support and we will help you.'
//                         )}
//                     </p>
//                 )}
//             </Shell>
//         );
//     }

//     // Pending
//     const submitted = verification.createdAt
//         ? new Date(verification.createdAt).toLocaleDateString('en-NG', {
//             day: 'numeric',
//             month: 'short',
//             year: 'numeric',
//         })
//         : null;

//     return (
//         <Shell>
//             <div className="text-center">
//                 <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
//                     <Clock className="text-amber-600" size={30} />
//                 </div>
//                 <h1 className="text-2xl font-extrabold text-gray-900" style={dsp}>
//                     {justSubmitted ? 'Documents submitted' : 'Under review'}
//                 </h1>
//                 <p className="mt-2 text-sm leading-relaxed text-gray-500">
//                     Our team is reviewing your documents. We will email you and notify you in the app as soon as
//                     there is a decision. You do not need to submit anything again.
//                 </p>
//             </div>

//             <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
//                 <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-500">
//                     <FileCheck2 size={14} className="text-green-600" />
//                     Received{submitted ? ` on ${submitted}` : ''}
//                 </div>
//                 <ul className="space-y-1.5">
//                     {Object.entries(verification.documents || {})
//                         .filter(([, received]) => received)
//                         .map(([key]) => (
//                             <li key={key} className="flex items-center gap-2 text-sm text-gray-700">
//                                 <CheckCircle2 size={14} className="text-green-600" />
//                                 {DOC_LABELS[key] || key}
//                             </li>
//                         ))}
//                 </ul>
//             </div>

//             <p className="mt-4 text-center text-xs text-gray-400">
//                 Until you are approved, you can keep using HR Nexus as a job seeker.
//             </p>

//             <div className="mt-6 flex flex-wrap justify-center gap-3">
//                 <Primary onClick={handleBackToJobs}>Browse jobs</Primary>
//                 <Secondary onClick={() => refetch()}>Refresh status</Secondary>
//             </div>
//         </Shell>
//     );
// }