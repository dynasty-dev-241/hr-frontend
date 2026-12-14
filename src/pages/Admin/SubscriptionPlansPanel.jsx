
import { useState } from "react";
import {
    useAdminSubscriptionPlans,
    useCreateSubscriptionPlan,
    useUpdateSubscriptionPlan,
    useSetSubscriptionPlanStatus,
    useSetSubscriptionPlanPublication,
} from "../../hooks/useAdmin";

const ENTITLEMENT_FIELDS = [
    ["cvCreation", "CV creation"],
    ["partialJobInformation", "Partial job information"],
    ["fullJobInformation", "Full job information"],
    ["verifiedJobAccess", "Verified job access"],
    ["applyToAllJobs", "Apply to all jobs"],
    ["jobRequests", "Job requests"],
    ["advancedFilters", "Advanced filters"],
    ["bulkApplications", "Bulk applications"],
    ["increasedNotifications", "Increased notifications"],
];

const emptyForm = () => ({
    name: "",
    slug: "",
    description: "",
    isFree: false,
    currency: "NGN",
    monthlyPrice: "",
    annualPrice: "",
    sortOrder: 0,
    isActive: true,
    isPublished: false,
    entitlements: {
        cvCreation: false,
        partialJobInformation: false,
        fullJobInformation: false,
        verifiedJobAccess: false,
        applyToAllJobs: false,
        jobRequests: false,
        advancedFilters: false,
        bulkApplications: false,
        increasedNotifications: false,
        notifications: {
            limit: 0,
            period: "month",
        },
    },
});

const toForm = (plan) => ({
    name: plan.name ?? "",
    slug: plan.slug ?? "",
    description: plan.description ?? "",
    isFree: Boolean(plan.isFree),
    currency: plan.currency ?? "NGN",
    monthlyPrice:
        plan.prices?.find((p) => p.intervalUnit === "month")
            ? (plan.prices.find((p) => p.intervalUnit === "month").amountKobo / 100).toFixed(2)
            : "",
    annualPrice:
        plan.prices?.find((p) => p.intervalUnit === "year")
            ? (plan.prices.find((p) => p.intervalUnit === "year").amountKobo / 100).toFixed(2)
            : "",
    sortOrder: plan.sortOrder ?? 0,
    isActive: Boolean(plan.isActive),
    isPublished: Boolean(plan.isPublished),
    entitlements: {
        ...emptyForm().entitlements,
        ...(plan.entitlements ?? {}),
        notifications: {
            ...emptyForm().entitlements.notifications,
            ...(plan.entitlements?.notifications ?? {}),
        },
    },
});

const formatMoney = (amountKobo, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format((amountKobo ?? 0) / 100);

const buildPrices = (form) => {
    if (form.isFree) return [];

    return [
        ["month", form.monthlyPrice],
        ["year", form.annualPrice],
    ]
        .filter(([, value]) => value !== "")
        .map(([intervalUnit, value]) => ({
            intervalUnit,
            intervalCount: 1,
            amountKobo: Math.round(Number(value) * 100),
        }));
};

export default function SubscriptionPlansPanel() {
    const { data: plans, loading, error, refetch } =
        useAdminSubscriptionPlans();

    const createPlan = useCreateSubscriptionPlan();
    const updatePlan = useUpdateSubscriptionPlan();
    const changeStatus = useSetSubscriptionPlanStatus();
    const changePublication = useSetSubscriptionPlanPublication();

    const [editingPlan, setEditingPlan] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [notice, setNotice] = useState(null);
    const [saving, setSaving] = useState(false);

    const [showForm, setShowForm] = useState(false);

    const isEditing = Boolean(editingPlan);
    const mutationPending =
        createPlan.pending ||
        updatePlan.pending ||
        changeStatus.pending ||
        changePublication.pending;

    const setField = (field, value) =>
        setForm((current) => ({ ...current, [field]: value }));

    const setEntitlement = (field, value) =>
        setForm((current) => ({
            ...current,
            entitlements: {
                ...current.entitlements,
                [field]: value,
            },
        }));

    const openCreate = () => {
        setEditingPlan(null);
        setForm(emptyForm());
        setNotice(null);
        setShowForm(true);
    };

    const openEdit = (plan) => {
        setEditingPlan(plan);
        setForm(toForm(plan));
        setNotice(null);
        setShowForm(true);
    };

    const closeForm = () => {
        setEditingPlan(null);
        setForm(emptyForm());
        setShowForm(false);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setNotice(null);

        if (!form.name.trim() || !form.slug.trim()) {
            setNotice({ tone: "bad", text: "Plan name and slug are required." });
            return;
        }

        if (!/^[a-z0-9-]+$/.test(form.slug.trim())) {
            setNotice({
                tone: "bad",
                text: "Slug must contain lowercase letters, numbers and hyphens only.",
            });
            return;
        }

        if (!/^[A-Za-z]{3}$/.test(form.currency.trim())) {
            setNotice({ tone: "bad", text: "Enter a valid three-letter currency code." });
            return;
        }

        const priceValues = [form.monthlyPrice, form.annualPrice].filter(
            (value) => value !== ""
        );

        if (
            priceValues.some(
                (value) =>
                    !Number.isFinite(Number(value)) ||
                    Number(value) <= 0 ||
                    !/^\d+(\.\d{1,2})?$/.test(value)
            )
        ) {
            setNotice({
                tone: "bad",
                text: "Prices must be positive amounts with no more than two decimal places.",
            });
            return;
        }

        const prices = buildPrices(form);

        if (!form.isFree && form.isPublished && prices.length === 0) {
            setNotice({
                tone: "bad",
                text: "Add at least one price before publishing a paid plan.",
            });
            return;
        }

        const payload = {
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description,
            currency: form.currency.trim().toUpperCase(),
            prices,
            entitlements: form.entitlements,
            sortOrder: Number(form.sortOrder),
        };

        if (!isEditing) {
            payload.isFree = form.isFree;
            payload.isActive = form.isActive;
            payload.isPublished = form.isPublished;
        }

        setSaving(true);

        const result = isEditing
            ? await updatePlan.run({ planId: editingPlan._id, ...payload })
            : await createPlan.run(payload);

        setSaving(false);

        if (!result.ok) {
            setNotice({ tone: "bad", text: result.error.message });
            return;
        }

        setNotice({
            tone: "ok",
            text: isEditing ? "Subscription plan updated." : "Subscription plan created.",
        });

        closeForm();
        await refetch();
    };

    const handleToggle = async (plan, field, mutation) => {
        setNotice(null);

        const result = await mutation.run({
            planId: plan._id,
            [field]: !plan[field],
        });

        if (!result.ok) {
            setNotice({ tone: "bad", text: result.error.message });
            return;
        }

        setNotice({
            tone: "ok",
            text: `Plan ${field === "isActive"
                ? (!plan[field] ? "activated" : "deactivated")
                : (!plan[field] ? "published" : "unpublished")
                } successfully.`,
        });

        await refetch();
    };

    return (
        <section className="space-y-5 rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold text-slate-900">
                        Subscription plans
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Configure plan pricing, benefits, availability and publication.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
                >
                    Create plan
                </button>
            </div>

            {notice && (
                <p className={`text-sm ${notice.tone === "ok" ? "text-emerald-700" : "text-red-700"}`}>
                    {notice.text}
                </p>
            )}

            {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                    {error.message}
                    <button type="button" onClick={refetch} className="ml-2 underline">
                        Retry
                    </button>
                </div>
            )}

            {loading ? (
                <p className="text-sm text-slate-500">Loading subscription plans…</p>
            ) : !plans?.length ? (
                <p className="text-sm text-slate-500">No subscription plans found.</p>
            ) : (
                <div className="space-y-3">
                    {plans.map((plan) => (
                        <article
                            key={plan._id}
                            className="rounded-lg border border-slate-200 p-4"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {plan.name}
                                        {plan.isFree && (
                                            <span className="ml-2 text-xs font-medium text-slate-500">
                                                FREE
                                            </span>
                                        )}
                                    </h3>
                                    <p className="text-xs text-slate-500">{plan.slug}</p>
                                    {plan.description && (
                                        <p className="mt-2 text-sm text-slate-600">
                                            {plan.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2 text-xs">
                                    <span className={`rounded-full px-2 py-1 ${plan.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                        {plan.isActive ? "Active" : "Inactive"}
                                    </span>
                                    <span className={`rounded-full px-2 py-1 ${plan.isPublished ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
                                        {plan.isPublished ? "Published" : "Unpublished"}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                                {plan.isFree ? (
                                    <span>Free plan</span>
                                ) : (
                                    <>
                                        {plan.prices?.map((price) => (
                                            <span key={price.intervalUnit}>
                                                {price.intervalUnit === "month" ? "Monthly" : "Annual"}:{" "}
                                                <strong className="text-slate-900">
                                                    {formatMoney(price.amountKobo, plan.currency)}
                                                </strong>
                                            </span>
                                        ))}
                                        {!plan.prices?.length && <span>No prices configured</span>}
                                    </>
                                )}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    disabled={mutationPending}
                                    onClick={() => openEdit(plan)}
                                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    disabled={mutationPending}
                                    onClick={() => handleToggle(plan, "isActive", changeStatus)}
                                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                                >
                                    {plan.isActive ? "Deactivate" : "Activate"}
                                </button>

                                <button
                                    type="button"
                                    disabled={mutationPending}
                                    onClick={() =>
                                        handleToggle(plan, "isPublished", changePublication)
                                    }
                                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                                >
                                    {plan.isPublished ? "Unpublish" : "Publish"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {showForm && (
                <form onSubmit={handleSubmit} className="space-y-4 border-t border-slate-200 pt-5">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900">
                            {isEditing ? `Edit ${editingPlan.name}` : "Create subscription plan"}
                        </h3>
                        <button type="button" onClick={closeForm} className="text-sm text-slate-500 underline">
                            Close
                        </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="text-sm text-slate-700">
                            Plan name *
                            <input
                                required
                                value={form.name}
                                onChange={(e) => setField("name", e.target.value)}
                                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                            />
                        </label>

                        <label className="text-sm text-slate-700">
                            Slug *
                            <input
                                required
                                value={form.slug}
                                onChange={(e) => setField("slug", e.target.value.toLowerCase())}
                                // disabled={isEditing}
                                placeholder="e.g. intermediate"
                                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-100"
                            />
                        </label>

                        <label className="text-sm text-slate-700 sm:col-span-2">
                            Description
                            <textarea
                                rows={2}
                                value={form.description}
                                onChange={(e) => setField("description", e.target.value)}
                                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                            />
                        </label>

                        <label className="text-sm text-slate-700">
                            Currency
                            <input
                                maxLength={3}
                                value={form.currency}
                                onChange={(e) => setField("currency", e.target.value.toUpperCase())}
                                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                            />
                        </label>

                        <label className="text-sm text-slate-700">
                            Sort order
                            <input
                                type="number"
                                min="0"
                                step="1"
                                value={form.sortOrder}
                                onChange={(e) => setField("sortOrder", e.target.value)}
                                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                            />
                        </label>
                    </div>

                    {!isEditing && (
                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                type="checkbox"
                                checked={form.isFree}
                                onChange={(e) => {
                                    setField("isFree", e.target.checked);
                                    if (e.target.checked) {
                                        setField("monthlyPrice", "");
                                        setField("annualPrice", "");
                                    }
                                }}
                            />
                            This is a free plan
                        </label>
                    )}

                    {!form.isFree && (
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="text-sm text-slate-700">
                                Monthly price ({form.currency})
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={form.monthlyPrice}
                                    onChange={(e) => setField("monthlyPrice", e.target.value)}
                                    placeholder="e.g. 9999.99"
                                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                                />
                            </label>

                            <label className="text-sm text-slate-700">
                                Annual price ({form.currency})
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={form.annualPrice}
                                    onChange={(e) => setField("annualPrice", e.target.value)}
                                    placeholder="e.g. 100000"
                                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                                />
                            </label>
                        </div>
                    )}

                    <div>
                        <h4 className="mb-2 text-sm font-semibold text-slate-900">
                            Entitlements
                        </h4>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {ENTITLEMENT_FIELDS.map(([field, label]) => (
                                <label key={field} className="flex items-center gap-2 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(form.entitlements[field])}
                                        onChange={(e) => setEntitlement(field, e.target.checked)}
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-md bg-slate-50 p-4">
                        <h4 className="mb-3 text-sm font-semibold text-slate-900">
                            Notification allowance
                        </h4>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <label className="text-sm text-slate-700">
                                Limit
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={form.entitlements.notifications?.limit ?? 0}
                                    onChange={(e) =>
                                        setEntitlement("notifications", {
                                            ...form.entitlements.notifications,
                                            limit: Number(e.target.value),
                                        })
                                    }
                                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                                />
                            </label>

                            <label className="text-sm text-slate-700">
                                Period
                                <select
                                    value={form.entitlements.notifications?.period ?? "month"}
                                    onChange={(e) =>
                                        setEntitlement("notifications", {
                                            ...form.entitlements.notifications,
                                            period: e.target.value,
                                        })
                                    }
                                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="day">Daily</option>
                                    <option value="week">Weekly</option>
                                    <option value="month">Monthly</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    {!isEditing && (
                        <div className="flex flex-wrap gap-5">
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={(e) => setField("isActive", e.target.checked)}
                                />
                                Active
                            </label>
                            <label className="flex items-center gap-2 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.isPublished}
                                    onChange={(e) => setField("isPublished", e.target.checked)}
                                />
                                Published
                            </label>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="submit"
                            disabled={saving || mutationPending}
                            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
                        >
                            {saving ? "Saving…" : isEditing ? "Save changes" : "Create plan"}
                        </button>
                        <button
                            type="button"
                            onClick={closeForm}
                            className="rounded-md border border-slate-300 px-4 py-2 text-sm"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
