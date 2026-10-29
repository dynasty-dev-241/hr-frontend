
import { useCallback, useEffect, useState } from "react";
import {
    getAdminTestimonials,
    createTestimonial,
    updateTestimonial,
    updateTestimonialStatus,
    deleteTestimonial,
} from "../../api/testimonials";

const INITIAL_FORM = {
    name: "",
    role: "",
    company: "",
    quote: "",
    rating: "5",
    isFeatured: false,
    displayOrder: "0",
    status: "draft",
};

const STATUSES = ["draft", "published", "archived"];

function StatusBadge({ status }) {
    const styles = {
        draft: "bg-amber-50 text-amber-800 ring-amber-200",
        published: "bg-emerald-50 text-emerald-800 ring-emerald-200",
        archived: "bg-slate-100 text-slate-700 ring-slate-200",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${styles[status] || styles.draft
                }`}
        >
            {status}
        </span>
    );
}

// function Stars({ rating }) {
//     return (
//         <span
//             className="whitespace-nowrap text-amber-400"
//             aria-label={`${rating} out of 5 stars`}
//         >
//             {"★".repeat(Math.max(0, Math.min(5, Number(rating) || 0)))}
//             {"☆".repeat(5 - Math.max(0, Math.min(5, Number(rating) || 0)))}
//         </span>
//     );
// }


function Stars({ rating }) {
  const safeRating = Math.max(
    0,
    Math.min(5, Number(rating) || 0)
  );

  return (
    <span
      className="whitespace-nowrap text-amber-400"
      role="img"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {"★".repeat(safeRating)}
      {"☆".repeat(5 - safeRating)}
    </span>
  );
}


function Field({ label, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </span>
            {children}
        </label>
    );
}

const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900";

export default function TestimonialsAdminPanel() {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [notice, setNotice] = useState(null);

    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [statusFilter, setStatusFilter] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);
    const [avatarFile, setAvatarFile] = useState(null);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState(null);

    const loadTestimonials = useCallback(async () => {
        setLoading(true);
        setListError("");

        try {
            const result = await getAdminTestimonials({
                page,
                limit: 10,
                status: statusFilter,
                search,
            });

            setTestimonials(result?.testimonials ?? []);
            setPages(Math.max(1, result?.pagination?.pages ?? 1));
            setTotal(result?.pagination?.total ?? 0);
        } catch (error) {
            setListError(error.message || "Unable to load testimonials.");
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter, search]);

    useEffect(() => {
        loadTestimonials();
    }, [loadTestimonials]);

    const resetForm = () => {
        setEditingId(null);
        setForm({ ...INITIAL_FORM });
        setAvatarFile(null);
        setFormError("");
    };

    const startEditing = (testimonial) => {
        setEditingId(testimonial._id);
        setForm({
            name: testimonial.name ?? "",
            role: testimonial.role ?? "",
            company: testimonial.company ?? "",
            quote: testimonial.quote ?? "",
            rating: String(testimonial.rating ?? 5),
            isFeatured: Boolean(testimonial.isFeatured),
            displayOrder: String(testimonial.displayOrder ?? 0),
            status: testimonial.status ?? "draft",
        });
        setAvatarFile(null);
        setFormError("");
        setNotice(null);
    };

    const handleFieldChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");
        setNotice(null);

        if (!form.name.trim() || !form.role.trim() || !form.quote.trim()) {
            setFormError("Name, role, and testimonial text are required.");
            return;
        }

        const rating = Number(form.rating);
        const displayOrder = Number(form.displayOrder);

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            setFormError("Rating must be a whole number between 1 and 5.");
            return;
        }

        if (!Number.isInteger(displayOrder) || displayOrder < 0) {
            setFormError("Display order must be a non-negative whole number.");
            return;
        }

        if (
            avatarFile &&
            !["image/jpeg", "image/png", "image/webp"].includes(avatarFile.type)
        ) {
            setFormError("Choose a JPG, PNG, or WebP image.");
            return;
        }

        if (avatarFile && avatarFile.size > 5 * 1024 * 1024) {
            setFormError("The avatar image must not exceed 5 MB.");
            return;
        }

        const formData = new FormData();

        formData.append("name", form.name.trim());
        formData.append("role", form.role.trim());
        formData.append("company", form.company.trim());
        formData.append("quote", form.quote.trim());
        formData.append("rating", String(rating));
        formData.append("isFeatured", String(form.isFeatured));
        formData.append("displayOrder", String(displayOrder));
        formData.append("status", form.status);

        if (avatarFile) {
            formData.append("avatar", avatarFile);
        }

        setSaving(true);

        try {
            if (editingId) {
                await updateTestimonial(editingId, formData);
                setNotice({
                    tone: "success",
                    message: "Testimonial updated successfully.",
                });
            } else {
                await createTestimonial(formData);
                setNotice({
                    tone: "success",
                    message: "Testimonial created successfully.",
                });
            }

            resetForm();
            await loadTestimonials();
        } catch (error) {
            setFormError(error.message || "Unable to save this testimonial.");
        } finally {
            setSaving(false);
        }
    };

    const changeStatus = async (testimonial, nextStatus) => {
        setNotice(null);
        setBusyId(testimonial._id);

        try {
            await updateTestimonialStatus(testimonial._id, nextStatus);

            setNotice({
                tone: "success",
                message: `Testimonial ${nextStatus} successfully.`,
            });

            await loadTestimonials();
        } catch (error) {
            setNotice({
                tone: "error",
                message: error.message || "Unable to update testimonial status.",
            });
        } finally {
            setBusyId(null);
        }
    };

    const removeTestimonial = async (testimonial) => {
        const confirmed = window.confirm(
            `Delete the testimonial from ${testimonial.name}? This action cannot be undone.`
        );

        if (!confirmed) return;

        setNotice(null);
        setBusyId(testimonial._id);

        try {
            await deleteTestimonial(testimonial._id);

            if (editingId === testimonial._id) resetForm();

            setNotice({
                tone: "success",
                message: "Testimonial deleted successfully.",
            });

            // If the last row on a page was deleted, return to the previous page.
            if (testimonials.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await loadTestimonials();
            }
        } catch (error) {
            setNotice({
                tone: "error",
                message: error.message || "Unable to delete testimonial.",
            });
        } finally {
            setBusyId(null);
        }
    };

    const applySearch = (event) => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const changeFilter = (value) => {
        setPage(1);
        setStatusFilter(value);
    };

    return (
        <section className="space-y-6">
            <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Testimonials
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Create, review, publish, and manage testimonials displayed on the
                        public landing page.
                    </p>
                </div>

                <span className="text-sm text-slate-500">
                    {total.toLocaleString()} matching testimonial
                    {total === 1 ? "" : "s"}
                </span>
            </header>

            {notice && (
                <div
                    role="status"
                    className={`rounded-lg border p-3 text-sm ${notice.tone === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : "border-red-200 bg-red-50 text-red-800"
                        }`}
                >
                    {notice.message}
                </div>
            )}

            {/* Create / edit form */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h3 className="font-semibold text-slate-900">
                            {editingId ? "Edit testimonial" : "Create testimonial"}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Testimonials should reflect genuine, authorised feedback.
                        </p>
                    </div>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            className="text-sm font-medium text-slate-600 underline"
                        >
                            Cancel editing
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Reviewer name *">
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleFieldChange}
                                maxLength={120}
                                required
                                className={inputClass}
                                placeholder="e.g. Ada Okafor"
                            />
                        </Field>

                        <Field label="Role or occupation *">
                            <input
                                name="role"
                                value={form.role}
                                onChange={handleFieldChange}
                                maxLength={120}
                                required
                                className={inputClass}
                                placeholder="e.g. Job Seeker"
                            />
                        </Field>

                        <Field label="Company (optional)">
                            <input
                                name="company"
                                value={form.company}
                                onChange={handleFieldChange}
                                maxLength={120}
                                className={inputClass}
                                placeholder="e.g. Example Limited"
                            />
                        </Field>

                        <Field label="Rating">
                            <select
                                name="rating"
                                value={form.rating}
                                onChange={handleFieldChange}
                                className={inputClass}
                            >
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <option key={rating} value={rating}>
                                        {rating} out of 5 stars
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <Field label="Testimonial *">
                        <textarea
                            name="quote"
                            value={form.quote}
                            onChange={handleFieldChange}
                            maxLength={2000}
                            rows={4}
                            required
                            className={inputClass}
                            placeholder="Enter the review..."
                        />
                        <span className="mt-1 block text-xs text-slate-500">
                            {form.quote.length}/2000 characters
                        </span>
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Publication status">
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleFieldChange}
                                className={inputClass}
                            >
                                {STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status[0].toUpperCase() + status.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Display order">
                            <input
                                type="number"
                                name="displayOrder"
                                value={form.displayOrder}
                                onChange={handleFieldChange}
                                min="0"
                                step="1"
                                className={inputClass}
                            />
                        </Field>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                name="isFeatured"
                                checked={form.isFeatured}
                                onChange={handleFieldChange}
                                className="h-4 w-4 rounded border-slate-300"
                            />
                            Feature this testimonial
                        </label>
                    </div>

                    <Field label={editingId ? "Replace reviewer image (optional)" : "Reviewer image (optional)"}>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(event) =>
                                setAvatarFile(event.target.files?.[0] ?? null)
                            }
                            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-medium file:text-slate-700 hover:file:bg-slate-200"
                        />
                        <span className="mt-1 block text-xs text-slate-500">
                            JPG, PNG, or WebP; maximum 5 MB. Leave empty to keep the current
                            image when editing.
                        </span>
                    </Field>

                    {avatarFile && (
                        <p className="text-sm text-slate-600">
                            Selected image: {avatarFile.name}
                        </p>
                    )}

                    {formError && (
                        <p role="alert" className="text-sm text-red-700">
                            {formError}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving
                            ? "Saving…"
                            : editingId
                                ? "Save changes"
                                : "Create testimonial"}
                    </button>
                </form>
            </section>

            {/* List filters */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <form onSubmit={applySearch} className="flex flex-1 gap-2">
                        <label className="flex-1">
                            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                                Search testimonials
                            </span>
                            <input
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                placeholder="Search name, role, company, or text"
                                className={inputClass}
                            />
                        </label>

                        <button
                            type="submit"
                            className="self-end rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                        >
                            Search
                        </button>
                    </form>

                    <label className="block lg:w-48">
                        <span className="mb-1.5 block text-sm font-medium text-slate-700">
                            Filter by status
                        </span>
                        <select
                            value={statusFilter}
                            onChange={(event) => changeFilter(event.target.value)}
                            className={inputClass}
                        >
                            <option value="">All statuses</option>
                            {STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {status[0].toUpperCase() + status.slice(1)}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            </section>

            {/* Testimonials list */}
            <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h3 className="font-semibold text-slate-900">
                        Existing testimonials
                    </h3>
                </div>

                <div className="p-5">
                    {listError ? (
                        <div role="alert" className="text-sm text-red-700">
                            <p>{listError}</p>
                            <button
                                type="button"
                                onClick={loadTestimonials}
                                className="mt-2 font-medium underline"
                            >
                                Try again
                            </button>
                        </div>
                    ) : loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 3 }, (_, index) => (
                                <div
                                    key={index}
                                    className="h-24 animate-pulse rounded-lg bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : testimonials.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">
                            No testimonials match the current filters.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {testimonials.map((testimonial) => (
                                <article
                                    key={testimonial._id}
                                    className="rounded-lg border border-slate-200 p-4"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row">
                                        {testimonial.avatarUrl ? (
                                            <img
                                                src={testimonial.avatarUrl}
                                                alt=""
                                                loading="lazy"
                                                className="h-14 w-14 shrink-0 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg font-semibold text-slate-600">
                                                {testimonial.name?.trim()?.charAt(0)?.toUpperCase() || "?"}
                                            </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="font-semibold text-slate-900">
                                                    {testimonial.name}
                                                </h4>
                                                <StatusBadge status={testimonial.status} />
                                                {testimonial.isFeatured && (
                                                    <span className="text-xs font-medium text-amber-700">
                                                        Featured
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {[testimonial.role, testimonial.company]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </p>

                                            <div className="mt-2">
                                                <Stars rating={testimonial.rating} />
                                            </div>

                                            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                                                {testimonial.quote}
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    disabled={busyId === testimonial._id}
                                                    onClick={() => startEditing(testimonial)}
                                                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    Edit
                                                </button>

                                                {testimonial.status !== "published" && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === testimonial._id}
                                                        onClick={() =>
                                                            changeStatus(testimonial, "published")
                                                        }
                                                        className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
                                                    >
                                                        Publish
                                                    </button>
                                                )}

                                                {testimonial.status !== "draft" && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === testimonial._id}
                                                        onClick={() => changeStatus(testimonial, "draft")}
                                                        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                                    >
                                                        Move to draft
                                                    </button>
                                                )}

                                                {testimonial.status !== "archived" && (
                                                    <button
                                                        type="button"
                                                        disabled={busyId === testimonial._id}
                                                        onClick={() =>
                                                            changeStatus(testimonial, "archived")
                                                        }
                                                        className="rounded-md border border-amber-300 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-50 disabled:opacity-50"
                                                    >
                                                        Archive
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    disabled={busyId === testimonial._id}
                                                    onClick={() => removeTestimonial(testimonial)}
                                                    className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    {busyId === testimonial._id
                                                        ? "Processing…"
                                                        : "Delete"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {!listError && pages > 1 && (
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                            <p className="text-sm text-slate-500">
                                Page {page} of {pages}
                            </p>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={page <= 1 || loading}
                                    onClick={() => setPage((current) => current - 1)}
                                    className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={page >= pages || loading}
                                    onClick={() => setPage((current) => current + 1)}
                                    className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </section>
    );
}
