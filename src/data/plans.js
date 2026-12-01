// src/data/plans.js
// Single source of truth for the landing-page preview and the /pricing page.
// Prices are in kobo, mirroring the backend seed. Later this can be replaced by an API fetch.

export const PLANS = [
  {
    slug: "free", name: "Free", tagline: "Free CV creation and limited job notifications.",
    month: 0, year: 0,
    features: ["Free CV creation", "14 job notifications a week", "Partial job information"],
  },
  {
    slug: "basic", name: "Basic", tagline: "Full job information and access to apply for jobs.",
    month: 350000, year: 3696000,
    features: ["Everything in Free", "Full job information", "Verified job access", "Apply to all jobs", "Job requests", "Advanced filters"],
  },
  {
    slug: "intermediate", name: "Intermediate", tagline: "Full job access with an increased notification allowance.",
    month: 650000, year: 6864000,
    features: ["Everything in Basic", "Increased job notifications"],
  },
  {
    slug: "advance", name: "Advance", tagline: "Premium access with user-controlled bulk applications.",
    month: 999999, year: 10559989,
    features: ["Everything in Intermediate", "Bulk applications you control"],
  },
];

export const HIGHLIGHT_SLUG = "intermediate"; // "Most popular" ribbon; set to null to hide

// ---- Promo -----------------------------------------------------------------
// Keep these values identical to the `promo` object in the POST /broadcast/plans-promo request,
// so the email and the site always say the same thing.
// A date-only `endsAt` means the END of that day in Lagos (UTC+1), same as the email template.
const PROMO_CONFIG = {
  title: "Cyber Monday Week",
  percentOff: 25,
  code: "CB20",
  endsAt: "2026-12-02",
};

const promoEndDate = () => {
  const s = PROMO_CONFIG.endsAt;
  if (!s) return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T23:59:59+01:00`) : new Date(s);
  return isNaN(d) ? null : d;
};

const lagosDay = (d) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

export const PROMO = {
  ...PROMO_CONFIG,
  // Banners switch themselves off the moment the deadline passes. No redeploy needed.
  get active() {
    const end = promoEndDate();
    return !end || end > new Date();
  },
  // "Ends tonight", "Ends tomorrow", "Ends Wednesday, 2 December" (empty when there is no deadline)
  get urgency() {
    const end = promoEndDate();
    if (!end || end <= new Date()) return "";
    const diff = Math.round((Date.parse(lagosDay(end)) - Date.parse(lagosDay(new Date()))) / 86400000);
    if (diff <= 0) return "Ends tonight";
    if (diff === 1) return "Ends tomorrow";
    return "Ends " + end.toLocaleDateString("en-NG", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long" });
  },
};

export const naira = (kobo) =>
  "₦" + (kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: kobo % 100 ? 2 : 0, maximumFractionDigits: 2 });

export const savingPercent = (p) => (p.month ? Math.round((1 - p.year / (p.month * 12)) * 100) : 0);

export const cheapestPaidMonthly = Math.min(...PLANS.filter((p) => p.month > 0).map((p) => p.month));