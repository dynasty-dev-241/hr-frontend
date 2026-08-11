import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    BriefcaseBusiness,
    Building2,
    CheckCircle2,
    CircleDollarSign,
    FileText,
    MapPin,
    Plus,
    Tag,
    X,
} from 'lucide-react';

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function EditJobPage() {
    const navigate = useNavigate();
    const { jobId } = useParams();
    const location = useLocation();

    const existingJob = location.state?.job;

    const [form, setForm] = useState({
        title: '',
        description: '',
        company_name: '',
        location: '',
        workplaceType: 'remote',
        employmentType: 'Full-time',
        minSalary: '',
        maxSalary: '',
        status: 'opened'
    });

    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    /*
     * Fetch the job that is being edited.
     *
     * We already have the job inside EmployerPortal,
     * but fetching it here would require another endpoint
     * that you haven't provided yet.
     *
     * Therefore, this page expects the job data to be
     * passed through navigation state.
     */

    useEffect(() => {
        setLoading(false);
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    };

    useEffect(() => {
        if (!existingJob) {
            navigate('/employer', {
                replace: true,
            });

            return;
        }

        setForm({
            title: existingJob.title || '',
            description: existingJob.description || '',
            company_name: existingJob.company_name || '',
            location: existingJob.location || '',
            workplaceType:
                existingJob.workplaceType || 'remote',
            employmentType:
                existingJob.employmentType || 'Full-time',
            minSalary:
                existingJob.minSalary ?? '',
            maxSalary:
                existingJob.maxSalary ?? '',
            status: 
                existingJob.status || 'opened'
        });

        setTags(
            Array.isArray(existingJob.tags)
                ? existingJob.tags
                : []
        );

        setLoading(false);
    }, [existingJob, navigate]);

    const addTag = () => {
        const cleanedTag = tagInput.trim();

        if (!cleanedTag) return;

        if (
            tags.some(
                (tag) =>
                    tag.toLowerCase() === cleanedTag.toLowerCase()
            )
        ) {
            setTagInput('');
            return;
        }

        setTags((current) => [
            ...current,
            cleanedTag,
        ]);

        setTagInput('');
    };

    const removeTag = (tagToRemove) => {
        setTags((current) =>
            current.filter(
                (tag) => tag !== tagToRemove
            )
        );
    };

    const handleTagKeyDown = (event) => {
        if (
            event.key === 'Enter' ||
            event.key === ','
        ) {
            event.preventDefault();
            addTag();
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setSuccess('');

        if (!form.title.trim()) {
            setError('Please provide a job title.');
            return;
        }

        if (!form.description.trim()) {
            setError(
                'Please provide a job description.'
            );
            return;
        }

        if (!form.company_name.trim()) {
            setError(
                'Please provide the company name.'
            );
            return;
        }

        if (!form.location.trim()) {
            setError(
                'Please provide the job location.'
            );
            return;
        }

        const minSalary = Number(form.minSalary);
        const maxSalary = Number(form.maxSalary);

        if (
            form.minSalary !== '' &&
            Number.isNaN(minSalary)
        ) {
            setError('Minimum salary must be a number.');
            return;
        }

        if (
            form.maxSalary !== '' &&
            Number.isNaN(maxSalary)
        ) {
            setError('Maximum salary must be a number.');
            return;
        }

        if (
            form.minSalary !== '' &&
            form.maxSalary !== '' &&
            minSalary > maxSalary
        ) {
            setError(
                'Minimum salary cannot be greater than maximum salary.'
            );
            return;
        }

        /*
         * IMPORTANT:
         *
         * We only send fields that are actually being
         * updated. Your backend example demonstrates
         * that the PATCH endpoint supports partial updates.
         */
        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            company_name: form.company_name.trim(),
            location: form.location.trim(),
            tags,
            workplaceType: form.workplaceType,
            employmentType: form.employmentType,
            status: form.status
        };

        if (form.minSalary !== '') {
            payload.minSalary = minSalary;
        }

        if (form.maxSalary !== '') {
            payload.maxSalary = maxSalary;
        }

        try {
            setSaving(true);

            const response = await fetch(
                `${BASE_URL}/jobs/update-job?jobId=${jobId}`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await response.json();

            console.log(
                'Update job response:',
                data
            );

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    'Unable to update this job.'
                );
            }

            setShowSuccessModal(true);

            setTimeout(() => {
                navigate('/employer', {
                    replace: true,
                });
            }, 10000);

        } catch (error) {
            console.error(
                'Update job error:',
                error
            );

            setError(
                error.message ||
                'Something went wrong while updating the job.'
            );
        } finally {
            setSaving(false);
        }
    };

    /*
     * We currently don't have a GET /jobs/:id endpoint
     * in the endpoints you've given me.
     *
     * So the actual form population will be handled
     * through navigation state from EmployerPortal.
     */

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50">
                <div className="flex items-center gap-3 text-sm font-medium text-zinc-600">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-emerald-500" />
                    Loading job...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-950">

            {/* Header */}
            <header className="border-b border-zinc-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center px-4 py-4 sm:px-6 lg:px-8">

                    <button
                        type="button"
                        onClick={() =>
                            navigate('/employer')
                        }
                        className="group inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
                    >
                        <ArrowLeft
                            size={18}
                            className="transition-transform group-hover:-translate-x-1"
                        />
                        Back to Employer Portal
                    </button>

                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">

                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold text-emerald-600">
                        Employer Portal
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight">
                        Edit job listing
                    </h1>

                    <p className="mt-3 text-zinc-500">
                        Update the information candidates see
                        when they view this position.
                    </p>
                </div>

                {error && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <X
                            size={18}
                            className="mt-0.5 shrink-0"
                        />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0"
                        />

                        <div>
                            <p className="font-semibold">
                                {success}
                            </p>

                            <p className="mt-1 text-emerald-600">
                                Returning to your Employer Portal...
                            </p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="space-y-6">

                        {/* Job information */}
                        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                            <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <FileText size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold">
                                            Job information
                                        </h2>

                                        <p className="mt-0.5 text-sm text-zinc-500">
                                            Update the main details of this position.
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="space-y-5 p-5 sm:p-6">

                                <div>
                                    <label
                                        htmlFor="title"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Job title
                                    </label>

                                    <input
                                        id="title"
                                        name="title"
                                        value={form.title}
                                        onChange={handleChange}
                                        placeholder="e.g. Backend Developer"
                                        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="description"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Description
                                    </label>

                                    <textarea
                                        id="description"
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={8}
                                        className="w-full resize-y rounded-xl border border-zinc-300 px-4 py-3 text-sm leading-6 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="company_name"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Company name
                                    </label>

                                    <div className="relative">
                                        <Building2
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                                        />

                                        <input
                                            id="company_name"
                                            name="company_name"
                                            value={form.company_name}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-zinc-300 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="location"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Location
                                    </label>

                                    <div className="relative">
                                        <MapPin
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                                        />

                                        <input
                                            id="location"
                                            name="location"
                                            value={form.location}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-zinc-300 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                        />
                                    </div>
                                </div>

                            </div>
                        </section>

                        {/* Classification */}
                        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                            <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <BriefcaseBusiness size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold">
                                            Classification
                                        </h2>

                                        <p className="mt-0.5 text-sm text-zinc-500">
                                            Update the working arrangement.
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">

                                <div>
                                    <label
                                        htmlFor="workplaceType"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Workplace type
                                    </label>

                                    <select
                                        id="workplaceType"
                                        name="workplaceType"
                                        value={form.workplaceType}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    >
                                        <option value="remote">
                                            Remote
                                        </option>
                                        <option value="hybrid">
                                            Hybrid
                                        </option>
                                        <option value="on-site">
                                            On-site
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="employmentType"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Employment type
                                    </label>

                                    <select
                                        id="employmentType"
                                        name="employmentType"
                                        value={form.employmentType}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    >
                                        <option value="Full-time">
                                            Full-time
                                        </option>
                                        <option value="Part-time">
                                            Part-time
                                        </option>
                                        <option value="Contract">
                                            Contract
                                        </option>
                                        <option value="Internship">
                                            Internship
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="status"
                                        className="mb-2 block text-sm font-semibold text-zinc-800"
                                    >
                                        Job status
                                    </label>

                                    <select
                                        id="status"
                                        name="status"
                                        value={form.status}
                                        onChange={handleChange}
                                        className="w-full appearance-none rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    >
                                        <option value="opened">Opened</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>

                            </div>
                        </section>

                        {/* Salary */}
                        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                            <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <CircleDollarSign size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold">
                                            Salary
                                        </h2>

                                        <p className="mt-0.5 text-sm text-zinc-500">
                                            Update the compensation range.
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">

                                <div>
                                    <label
                                        htmlFor="minSalary"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Minimum salary
                                    </label>

                                    <input
                                        id="minSalary"
                                        name="minSalary"
                                        type="number"
                                        min="0"
                                        value={form.minSalary}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="maxSalary"
                                        className="mb-2 block text-sm font-semibold"
                                    >
                                        Maximum salary
                                    </label>

                                    <input
                                        id="maxSalary"
                                        name="maxSalary"
                                        type="number"
                                        min="0"
                                        value={form.maxSalary}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    />
                                </div>

                            </div>
                        </section>

                        {/* Tags */}
                        <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                            <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                                <div className="flex items-center gap-3">

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <Tag size={19} />
                                    </div>

                                    <div>
                                        <h2 className="font-semibold">
                                            Skills & tags
                                        </h2>

                                        <p className="mt-0.5 text-sm text-zinc-500">
                                            Update the keywords attached to this job.
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="p-5 sm:p-6">

                                <div className="flex gap-2">

                                    <input
                                        value={tagInput}
                                        onChange={(event) =>
                                            setTagInput(event.target.value)
                                        }
                                        onKeyDown={handleTagKeyDown}
                                        placeholder="Add a skill or keyword"
                                        className="min-w-0 flex-1 rounded-xl border border-zinc-300 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={addTag}
                                        className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
                                    >
                                        <Plus size={17} />
                                        Add
                                    </button>

                                </div>

                                {tags.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
                                            >
                                                {tag}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeTag(tag)
                                                    }
                                                >
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}

                            </div>
                        </section>

                        {/* Save */}
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                            <button
                                type="button"
                                onClick={() =>
                                    navigate('/employer')
                                }
                                className="rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                                        Saving changes...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 size={17} />
                                        Save changes
                                    </>
                                )}
                            </button>

                        </div>

                    </div>

                </form>
            </main>

            {showSuccessModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

                    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl">

                        {/* Emerald accent */}
                        <div className="h-1.5 w-full bg-emerald-500" />

                        <div className="px-6 pb-7 pt-8 text-center sm:px-8">

                            {/* Success icon */}
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">

                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-black shadow-lg shadow-emerald-500/20">

                                    <CheckCircle2
                                        size={25}
                                        strokeWidth={2.5}
                                    />

                                </div>

                            </div>

                            {/* Heading */}
                            <h2 className="mt-5 text-2xl font-bold tracking-tight text-zinc-950">
                                Job updated successfully
                            </h2>

                            {/* Description */}
                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-500">
                                Your changes have been saved successfully.
                                Your job listing is now up to date.
                            </p>

                            {/* Redirect message */}
                            <div className="mt-6 rounded-2xl bg-zinc-50 px-4 py-3">

                                <div className="flex items-center justify-center gap-2 text-sm font-medium text-zinc-700">

                                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />

                                    Returning you to your Employer Portal...

                                </div>

                            </div>

                            {/* Progress indicator */}
                            <div className="mt-5 h-1 overflow-hidden rounded-full bg-zinc-100">

                                <div
                                    className="h-full origin-left rounded-full bg-emerald-500"
                                    style={{
                                        animation:
                                            'successProgress 10s linear forwards',
                                    }}
                                />

                            </div>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}