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

// Flip `active` to false when the campaign ends and every banner disappears.
export const PROMO = { active: true, title: "Black Friday", percentOff: 20, code: "BF20" };

export const naira = (kobo) =>
  "₦" + (kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: kobo % 100 ? 2 : 0, maximumFractionDigits: 2 });

export const savingPercent = (p) => (p.month ? Math.round((1 - p.year / (p.month * 12)) * 100) : 0);

export const cheapestPaidMonthly = Math.min(...PLANS.filter((p) => p.month > 0).map((p) => p.month));