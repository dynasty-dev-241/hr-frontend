// Old one:

// import React, { useEffect, useMemo, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { ArrowLeft, Camera, Upload, AlertCircle, Loader2, Lock, ShieldCheck } from 'lucide-react';
// import useEmployerVerification from '../hooks/UseEmployerVerification';
// import { prepareImage } from '../utils/ImageUtils';
// import { authHeaders } from '../context/AuthContext';

// const BASE_URL = import.meta.env.VITE_BASE_URL;
// const dsp = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

// const ID_TYPES = [
//     { value: 'national_id', label: 'National ID card' },
//     { value: 'passport', label: 'International passport' },
//     { value: 'drivers_license', label: "Driver's license" },
//     { value: 'voters_card', label: "Voter's card" },
//     { value: 'nin_slip', label: 'NIN slip' },
//     { value: 'other', label: 'Other government-issued ID' },
// ];

// // `risky` categories need proof of address (matches the backend list).
// const CATEGORIES = [
//     { value: 'general', label: 'Office, retail and professional roles', risky: false },
//     { value: 'driver', label: 'Drivers', risky: true },
//     { value: 'domestic_staff', label: 'Domestic staff (house help, cook, cleaner)', risky: true },
//     { value: 'security', label: 'Security personnel', risky: true },
//     { value: 'home_tutor', label: 'Home tutors and lesson teachers', risky: true },
//     { value: 'caregiver', label: 'Caregivers and nannies', risky: true },
//     { value: 'other_in_person', label: 'Other work done at a home or on-site', risky: true },
// ];

// const inputCls =
//     'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20';

// /* ------------------------------------------------------------------ */

// function Field({ label, hint, error, children }) {
//     return (
//         <div>
//             <label className="mb-1.5 block text-sm font-semibold text-gray-900">{label}</label>
//             {children}
//             {hint && !error && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>}
//             {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
//         </div>
//     );
// }

// function ImageField({ label, hint, required, value, onPick, onClear, cameraFacing, error }) {
//     const uploadRef = useRef(null);
//     const cameraRef = useRef(null);
//     const isTouch = useMemo(
//         () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches,
//         []
//     );

//     const handle = (e) => {
//         const f = e.target.files?.[0];
//         e.target.value = '';
//         if (f) onPick(f);
//     };

//     return (
//         <div>
//             <p className="text-sm font-semibold text-gray-900">
//                 {label}
//                 {required && <span className="text-red-500"> *</span>}
//             </p>
//             {hint && <p className="mb-2 mt-0.5 text-xs text-gray-500">{hint}</p>}

//             <input ref={uploadRef} type="file" accept="image/*" className="hidden" onChange={handle} />
//             <input
//                 ref={cameraRef}
//                 type="file"
//                 accept="image/*"
//                 capture={cameraFacing}
//                 className="hidden"
//                 onChange={handle}
//             />

//             {value ? (
//                 <div className="flex items-center gap-4 rounded-xl border border-gray-200 p-3">
//                     <img
//                         src={value.preview}
//                         alt={`${label} preview`}
//                         onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
//                         className="h-20 w-28 shrink-0 rounded-lg bg-gray-100 object-cover"
//                     />
//                     <div className="min-w-0 flex-1">
//                         <p className="truncate text-sm text-gray-700">{value.name}</p>
//                         <p className="text-xs text-gray-400">{Math.round(value.size / 1024)} KB</p>
//                         <div className="mt-2 flex gap-4 text-xs font-semibold">
//                             <button
//                                 type="button"
//                                 onClick={() => uploadRef.current.click()}
//                                 className="text-green-700 hover:underline"
//                             >
//                                 Replace
//                             </button>
//                             <button type="button" onClick={onClear} className="text-red-600 hover:underline">
//                                 Remove
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             ) : (
//                 <div
//                     className={`rounded-xl border-2 border-dashed p-5 text-center ${error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'
//                         }`}
//                 >
//                     <div className="flex flex-wrap justify-center gap-2">
//                         {isTouch && (
//                             <button
//                                 type="button"
//                                 onClick={() => cameraRef.current.click()}
//                                 className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-500"
//                             >
//                                 <Camera size={14} /> Take photo
//                             </button>
//                         )}
//                         <button
//                             type="button"
//                             onClick={() => uploadRef.current.click()}
//                             className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold ${isTouch
//                                     ? 'border border-gray-300 bg-white text-gray-700 hover:border-gray-400'
//                                     : 'bg-green-600 text-white hover:bg-green-500'
//                                 }`}
//                         >
//                             <Upload size={14} /> Upload image
//                         </button>
//                     </div>
//                     <p className="mt-2 text-xs text-gray-400">JPG, PNG or WEBP</p>
//                 </div>
//             )}
//             {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
//         </div>
//     );
// }

// /* ------------------------------------------------------------------ */

// export default function EmployerVerificationForm() {
//     const navigate = useNavigate();
//     const status = useEmployerVerification();

//     const [idType, setIdType] = useState('national_id');
//     const [idNumberLast4, setIdNumberLast4] = useState('');
//     const [fullNameOnId, setFullNameOnId] = useState('');
//     const [addressOnId, setAddressOnId] = useState('');
//     const [cats, setCats] = useState(['general']);
//     const [files, setFiles] = useState({
//         idFront: null,
//         idBack: null,
//         selfie: null,
//         proofOfAddress: null,
//     });
//     const [consent, setConsent] = useState(false);
//     const [submitting, setSubmitting] = useState(false);
//     const [error, setError] = useState('');
//     const [errors, setErrors] = useState({});

//     // Free object URLs when leaving the page.
//     const filesRef = useRef(files);
//     filesRef.current = files;
//     useEffect(
//         () => () => Object.values(filesRef.current).forEach((f) => f && URL.revokeObjectURL(f.preview)),
//         []
//     );

//     // Route guard: employers and people already under review do not belong here.
//     useEffect(() => {
//         if (status.loading || status.error) return;
//         if (status.isEmployer) navigate('/employer', { replace: true });
//         else if (status.verification?.status === 'pending' || status.attemptsLeft === 0)
//             navigate('/dashboard/become-employer/status', { replace: true });
//     }, [status, navigate]);

//     const highRisk = cats.some((c) => CATEGORIES.find((x) => x.value === c)?.risky);

//     const toggleCat = (value) =>
//         setCats((prev) => (prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]));

//     const pickFile = async (key, file) => {
//         setErrors((e) => ({ ...e, [key]: '' }));
//         try {
//             const prepared = await prepareImage(file);
//             const preview = URL.createObjectURL(prepared);
//             setFiles((prev) => {
//                 if (prev[key]) URL.revokeObjectURL(prev[key].preview);
//                 return {
//                     ...prev,
//                     [key]: { file: prepared, preview, name: prepared.name, size: prepared.size },
//                 };
//             });
//         } catch (err) {
//             setErrors((e) => ({ ...e, [key]: err.message }));
//         }
//     };

//     const clearFile = (key) =>
//         setFiles((prev) => {
//             if (prev[key]) URL.revokeObjectURL(prev[key].preview);
//             return { ...prev, [key]: null };
//         });

//     const validate = () => {
//         const e = {};
//         if (fullNameOnId.trim().length < 3) e.fullNameOnId = 'Enter your full name exactly as on the ID.';
//         if (addressOnId.trim().length < 10) e.addressOnId = 'Enter your full address (at least 10 characters).';
//         if (idNumberLast4 && !/^[A-Za-z0-9]{4}$/.test(idNumberLast4))
//             e.idNumberLast4 = 'Enter exactly 4 letters or digits.';
//         if (!files.idFront) e.idFront = 'Add a photo of the front of your ID.';
//         if (!files.selfie) e.selfie = 'Add a clear selfie.';
//         if (highRisk && !files.proofOfAddress)
//             e.proofOfAddress = 'Proof of address is required for the job types you selected.';
//         if (!consent) e.consent = 'Please confirm to continue.';
//         setErrors((prev) => ({ ...prev, ...e }));
//         return Object.keys(e).length === 0;
//     };

//     const handleSubmit = async (ev) => {
//         ev.preventDefault();
//         setError('');
//         if (!validate()) return;

//         const fd = new FormData();
//         fd.append('idType', idType);
//         if (idNumberLast4) fd.append('idNumberLast4', idNumberLast4);
//         fd.append('fullNameOnId', fullNameOnId.trim());
//         fd.append('addressOnId', addressOnId.trim());
//         (cats.length ? cats : ['general']).forEach((c) => fd.append('intendedCategories', c));
//         Object.entries(files).forEach(([key, v]) => v && fd.append(key, v.file));

//         try {
//             setSubmitting(true);
//             const res = await fetch(`${BASE_URL}/employer-verification`, {
//                 method: 'POST',
//                 headers: authHeaders(), // Authorization only; the browser sets the multipart boundary
//                 body: fd,
//             });
//             const data = await res.json().catch(() => ({}));

//             if (res.status === 401) throw new Error('Your session has expired. Please sign in again.');
//             if (res.status === 409) return navigate('/dashboard/become-employer/status', { replace: true });
//             if (!res.ok) {
//                 const detail = Array.isArray(data?.errors) ? ` ${data.errors.join(' ')}` : '';
//                 throw new Error((data?.message || 'Submission failed.') + detail);
//             }
//             navigate('/dashboard/become-employer/status', { replace: true, state: { justSubmitted: true } });
//         } catch (err) {
//             setError(err.message || 'Something went wrong. Please try again.');
//         } finally {
//             setSubmitting(false);
//         }
//     };

//     /* ---- render ---- */

//     if (status.loading) {
//         return (
//             <div className="flex min-h-screen items-center justify-center bg-gray-50">
//                 <Loader2 className="animate-spin text-green-600" />
//             </div>
//         );
//     }

//     if (status.error) {
//         return (
//             <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
//                 <div className="max-w-sm rounded-2xl border border-gray-200 bg-white p-6 text-center">
//                     <p className="text-sm text-gray-700">{status.error}</p>
//                     <button
//                         onClick={() => status.refetch()}
//                         className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-500"
//                     >
//                         Try again
//                     </button>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
//             <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');`}</style>

//             <header className="bg-gray-900 px-6 py-10 sm:px-8">
//                 <div className="mx-auto max-w-2xl">
//                     <button
//                         type="button"
//                         onClick={() => navigate('/dashboard/become-employer')}
//                         className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white"
//                     >
//                         <ArrowLeft size={14} /> Back
//                     </button>
//                     <p className="text-xs font-bold tracking-widest text-green-500">STEP 2 OF 3</p>
//                     <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl" style={dsp}>
//                         Verify your identity
//                     </h1>
//                     <p className="mt-2 max-w-lg text-sm leading-relaxed text-gray-400">
//                         Job seekers trust employers they can identify. Upload a government ID and a selfie so our
//                         team can confirm you are who you say you are.
//                     </p>
//                 </div>
//             </header>

//             <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-0">
//                 {status.verification?.status === 'rejected' && (
//                     <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
//                         <p className="font-semibold">Your last submission was not approved.</p>
//                         {status.verification.rejectionReason && (
//                             <p className="mt-1">Reason: {status.verification.rejectionReason}</p>
//                         )}
//                         <p className="mt-1 text-xs">
//                             {status.attemptsLeft} {status.attemptsLeft === 1 ? 'attempt' : 'attempts'} left.
//                         </p>
//                     </div>
//                 )}

//                 {error && (
//                     <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4">
//                         <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
//                         <p className="text-sm font-medium text-red-700">{error}</p>
//                     </div>
//                 )}

//                 {/* Details */}
//                 <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
//                     <h2 className="text-base font-bold text-gray-900" style={dsp}>
//                         Your details
//                     </h2>

//                     <Field label="ID type">
//                         <select value={idType} onChange={(e) => setIdType(e.target.value)} className={inputCls}>
//                             {ID_TYPES.map((t) => (
//                                 <option key={t.value} value={t.value}>
//                                     {t.label}
//                                 </option>
//                             ))}
//                         </select>
//                     </Field>

//                     <Field label="Full name, exactly as on the ID" error={errors.fullNameOnId}>
//                         <input
//                             value={fullNameOnId}
//                             onChange={(e) => setFullNameOnId(e.target.value)}
//                             className={inputCls}
//                             autoComplete="name"
//                         />
//                     </Field>

//                     <Field
//                         label="Your address"
//                         hint="Your current residential address. It will be checked against your documents."
//                         error={errors.addressOnId}
//                     >
//                         <textarea
//                             value={addressOnId}
//                             onChange={(e) => setAddressOnId(e.target.value)}
//                             rows={2}
//                             className={inputCls}
//                             autoComplete="street-address"
//                         />
//                     </Field>

//                     <Field
//                         label="Last 4 characters of your ID number (optional)"
//                         hint="We never store the full number."
//                         error={errors.idNumberLast4}
//                     >
//                         <input
//                             value={idNumberLast4}
//                             onChange={(e) => setIdNumberLast4(e.target.value.slice(0, 4))}
//                             maxLength={4}
//                             className={`${inputCls} sm:w-40`}
//                         />
//                     </Field>
//                 </section>

//                 {/* Categories */}
//                 <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-6">
//                     <h2 className="text-base font-bold text-gray-900" style={dsp}>
//                         What kind of jobs will you post?
//                     </h2>
//                     <p className="text-xs text-gray-500">
//                         Select all that apply. Roles done in people's homes or in person need an extra proof of
//                         address to keep workers safe.
//                     </p>
//                     <div className="space-y-2.5 pt-1">
//                         {CATEGORIES.map((c) => (
//                             <label key={c.value} className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
//                                 <input
//                                     type="checkbox"
//                                     checked={cats.includes(c.value)}
//                                     onChange={() => toggleCat(c.value)}
//                                     className="h-4 w-4 rounded border-gray-300 accent-green-600"
//                                 />
//                                 {c.label}
//                             </label>
//                         ))}
//                     </div>
//                 </section>

//                 {/* Documents */}
//                 <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6">
//                     <div>
//                         <h2 className="text-base font-bold text-gray-900" style={dsp}>
//                             Your documents
//                         </h2>
//                         <p className="mt-1 text-xs text-gray-500">
//                             Use good light and keep all four corners of the ID in the frame. Your name, photo and
//                             address must be readable.
//                         </p>
//                     </div>

//                     <ImageField
//                         label="ID, front"
//                         required
//                         cameraFacing="environment"
//                         value={files.idFront}
//                         onPick={(f) => pickFile('idFront', f)}
//                         onClear={() => clearFile('idFront')}
//                         error={errors.idFront}
//                     />
//                     <ImageField
//                         label="ID, back"
//                         hint="Needed if your address is printed on the back."
//                         cameraFacing="environment"
//                         value={files.idBack}
//                         onPick={(f) => pickFile('idBack', f)}
//                         onClear={() => clearFile('idBack')}
//                         error={errors.idBack}
//                     />
//                     <ImageField
//                         label="Selfie"
//                         required
//                         hint="Face the camera, no sunglasses or filters."
//                         cameraFacing="user"
//                         value={files.selfie}
//                         onPick={(f) => pickFile('selfie', f)}
//                         onClear={() => clearFile('selfie')}
//                         error={errors.selfie}
//                     />
//                     {highRisk && (
//                         <ImageField
//                             label="Proof of address"
//                             required
//                             hint="A recent utility bill or bank statement showing your name and address."
//                             cameraFacing="environment"
//                             value={files.proofOfAddress}
//                             onPick={(f) => pickFile('proofOfAddress', f)}
//                             onClear={() => clearFile('proofOfAddress')}
//                             error={errors.proofOfAddress}
//                         />
//                     )}
//                 </section>

//                 {/* Consent + submit */}
//                 <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6">
//                     <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
//                         <Lock size={16} className="mt-0.5 shrink-0 text-green-600" />
//                         <p className="text-xs leading-relaxed text-gray-600">
//                             Your documents are stored privately and are only visible to authorized HR Nexus staff
//                             reviewing your request. They are never shown to job seekers or other employers.
//                         </p>
//                     </div>

//                     <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
//                         <input
//                             type="checkbox"
//                             checked={consent}
//                             onChange={(e) => {
//                                 setConsent(e.target.checked);
//                                 setErrors((p) => ({ ...p, consent: '' }));
//                             }}
//                             className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-green-600"
//                         />
//                         I confirm these documents are mine and I agree to HR Nexus using them to verify my identity.
//                     </label>
//                     {errors.consent && <p className="text-xs font-medium text-red-600">{errors.consent}</p>}

//                     <button
//                         type="submit"
//                         disabled={submitting}
//                         className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-green-500 disabled:opacity-60"
//                         style={dsp}
//                     >
//                         {submitting ? (
//                             <>
//                                 <Loader2 size={16} className="animate-spin" /> Uploading securely…
//                             </>
//                         ) : (
//                             <>
//                                 <ShieldCheck size={16} /> Submit for verification
//                             </>
//                         )}
//                     </button>
//                 </section>
//             </form>
//         </div>
//     );
// }