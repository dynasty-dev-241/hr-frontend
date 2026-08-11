import React, { useState } from 'react';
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
  Trash2,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BASE_URL = import.meta.env.VITE_BASE_URL;

const initialForm = {
  title: '',
  description: '',
  company_name: '',
  location: '',
  workplaceType: 'remote',
  employmentType: 'Full-time',
  minSalary: '',
  maxSalary: '',
  status: 'opened'
};

export default function CreateJobPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const addTag = () => {
    const cleanedTag = tagInput.trim();

    if (!cleanedTag) return;

    if (tags.some((tag) => tag.toLowerCase() === cleanedTag.toLowerCase())) {
      setTagInput('');
      return;
    }

    setTags((current) => [...current, cleanedTag]);
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setTags((current) =>
      current.filter((tag) => tag !== tagToRemove)
    );
  };

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (form.title.trim().length < 2) {
      setError('Please provide a valid job title.');
      return;
    }

    if (form.description.trim().length < 10) {
      setError('Please provide a more detailed job description.');
      return;
    }

    if (!form.company_name.trim()) {
      setError('Please provide the company name.');
      return;
    }

    if (!form.location.trim()) {
      setError('Please provide a job location.');
      return;
    }

    if (tags.length === 0) {
      setError('Please add at least one job tag.');
      return;
    }

    const minSalary = Number(form.minSalary);
    const maxSalary = Number(form.maxSalary);

    if (
      form.minSalary === '' ||
      form.maxSalary === '' ||
      Number.isNaN(minSalary) ||
      Number.isNaN(maxSalary)
    ) {
      setError('Please provide both minimum and maximum salary.');
      return;
    }

    if (minSalary < 0 || maxSalary < 0) {
      setError('Salary values cannot be negative.');
      return;
    }

    if (minSalary > maxSalary) {
      setError('Minimum salary cannot be greater than maximum salary.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${BASE_URL}/jobs/new`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          company_name: form.company_name.trim(),
          location: form.location.trim(),
          tags,
          workplaceType: form.workplaceType,
          employmentType: form.employmentType,
          minSalary,
          maxSalary,
          status: form.status
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || 'Unable to create this job.'
        );
      }

      setShowSuccessModal(true);

      setTimeout(() => {
        navigate('/employer', {
          replace: true,
        });
      }, 6000);


      // setSuccess(
      //   data?.message || 'Job created successfully.'
      // );

      // setTimeout(() => {
      //   navigate('/employer', {
      //     replace: true,
      //   });
      // }, 1200);

    } catch (err) {
      console.error('Create job error:', err);

      setError(
        err.message || 'Something went wrong while creating the job.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">

      {/* Header */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          <button
            type="button"
            onClick={() => navigate('/employer')}
            className="group inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            <ArrowLeft
              size={18}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Employer Portal
          </button>

          <div className="hidden items-center gap-2 text-sm font-semibold text-zinc-500 sm:flex">
            <BriefcaseBusiness size={17} />
            Job creation
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">

        {/* Page heading */}
        <div className="mb-8 max-w-3xl">
          <p className="mb-2 text-sm font-semibold text-emerald-600">
            Employer Portal
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Create a new job
          </h1>

          <p className="mt-3 text-base leading-7 text-zinc-500">
            Give candidates the information they need to understand the
            opportunity, the expectations, and how the role works.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <X size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">{success}</p>
              <p className="mt-0.5 text-emerald-600">
                Returning you to the Employer Portal...
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

            {/* Main form */}
            <div className="space-y-6 lg:col-span-2">

              {/* Basic information */}
              <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <FileText size={19} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-zinc-950">
                        Job information
                      </h2>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        Start with the basics of the position.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-5 p-5 sm:p-6">

                  {/* Job title */}
                  <div>
                    <label
                      htmlFor="title"
                      className="mb-2 block text-sm font-semibold text-zinc-800"
                    >
                      Job title
                    </label>

                    <input
                      id="title"
                      name="title"
                      type="text"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. Senior Frontend Developer"
                      className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="description"
                        className="block text-sm font-semibold text-zinc-800"
                      >
                        Job description
                      </label>

                      <span className="text-xs text-zinc-400">
                        {form.description.length} characters
                      </span>
                    </div>

                    <textarea
                      id="description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows={7}
                      placeholder="Describe the role, responsibilities, expectations, and what success looks like..."
                      className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  {/* Company */}
                  <div>
                    <label
                      htmlFor="company_name"
                      className="mb-2 block text-sm font-semibold text-zinc-800"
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
                        type="text"
                        value={form.company_name}
                        onChange={handleChange}
                        placeholder="e.g. Meta Inc."
                        className="w-full rounded-xl border border-zinc-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>
                  </div>

                  {/* Location */}
                  <div>
                    <label
                      htmlFor="location"
                      className="mb-2 block text-sm font-semibold text-zinc-800"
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
                        type="text"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="Insert the exact company location e.g. No. 7, Ogba Street, Central City Close, Lagos, Nigeria"
                        className="w-full rounded-xl border border-zinc-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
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
                      <h2 className="font-semibold text-zinc-950">
                        Job classification
                      </h2>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        Help candidates understand the working arrangement.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">

                  <div>
                    <label
                      htmlFor="workplaceType"
                      className="mb-2 block text-sm font-semibold text-zinc-800"
                    >
                      Workplace type
                    </label>

                    <select
                      id="workplaceType"
                      name="workplaceType"
                      value={form.workplaceType}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    >
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="on-site">On-site</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="employmentType"
                      className="mb-2 block text-sm font-semibold text-zinc-800"
                    >
                      Employment type
                    </label>

                    <select
                      id="employmentType"
                      name="employmentType"
                      value={form.employmentType}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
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

              {/* Tags */}
              <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Tag size={19} />
                    </div>

                    <div>
                      <h2 className="font-semibold text-zinc-950">
                        Skills & tags
                      </h2>
                      <p className="mt-0.5 text-sm text-zinc-500">
                        Add keywords candidates might search for.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6">

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(event) => setTagInput(event.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="e.g. JavaScript"
                      className="min-w-0 flex-1 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />

                    <button
                      type="button"
                      onClick={addTag}
                      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 cursor-pointer"
                    >
                      <Plus size={17} />
                      <span className="hidden sm:inline">
                        Add
                      </span>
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
                            onClick={() => removeTag(tag)}
                            className="rounded-full p-0.5 transition hover:bg-emerald-100"
                            aria-label={`Remove ${tag}`}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="mt-3 text-xs text-zinc-400">
                    Press Enter or comma after each tag.
                  </p>

                </div>
              </section>

            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-1">
              <div className="sticky top-6 space-y-6">

                {/* Salary */}
                <section className="rounded-2xl border border-zinc-200 bg-white shadow-sm">

                  <div className="border-b border-zinc-100 px-5 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <CircleDollarSign size={19} />
                      </div>

                      <div>
                        <h2 className="font-semibold text-zinc-950">
                          Salary range
                        </h2>
                        <p className="mt-0.5 text-sm text-zinc-500">
                          What will this role pay?
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">

                    <div>
                      <label
                        htmlFor="minSalary"
                        className="mb-2 block text-sm font-semibold text-zinc-800"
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
                        placeholder="50000"
                        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="maxSalary"
                        className="mb-2 block text-sm font-semibold text-zinc-800"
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
                        placeholder="100000"
                        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                      />
                    </div>

                    <div className="rounded-xl bg-zinc-50 px-4 py-3">
                      <p className="text-xs leading-5 text-zinc-500">
                        Enter the salary values in naira ₦
                      </p>
                    </div>

                  </div>
                </section>

                {/* Publish card */}
                <section className="rounded-2xl bg-zinc-950 p-5 text-white shadow-lg">

                  <h3 className="font-semibold">
                    Ready to publish?
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-400">
                    Review the information you've entered before publishing
                    this position.
                  </p>

                  <button
                    type="submit"
                    disabled={submitting || Boolean(success)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3.5 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                        Creating job...
                      </>
                    ) : (
                      <>
                        <BriefcaseBusiness size={17} />
                        Publish job
                      </>
                    )}
                  </button>

                </section>

              </div>
            </aside>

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
                Job has been created successfully
              </h2>

              {/* Description */}
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-500">
                Your new job has been created successfully.
                Your job listing will be automatically updated.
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