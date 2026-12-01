import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Check, Tag, ArrowRight } from "lucide-react";
import { handleRegister } from "../../utils/AuthenticationUtilities";
import { PLANS, PROMO, HIGHLIGHT_SLUG, naira, savingPercent } from "../../data/plans";

export default function PricingPreview() {
  const navigate = useNavigate();
  const [interval, setInterval] = useState("month");

  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="relative overflow-hidden bg-white px-6 py-20 md:py-24">
      {/* soft brand glow */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-[#00A86B]/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#064E3B]">Pricing</p>
          <h2 id="pricing-heading" className="mt-3 text-3xl font-bold text-[#0B0F19] md:text-4xl">
            Start free. Upgrade when you're ready to apply.
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            Build your CV for free, then unlock full job details, verified listings and applications with a plan that fits your search.
          </p>

          {PROMO.active && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#064E3B] px-4 py-2 text-sm font-medium text-white">
              <Tag size={14} className="text-[#00A86B]" />
              {PROMO.title}: up to {PROMO.percentOff}% off all plans{PROMO.urgency && <span className="font-bold text-amber-300"> · {PROMO.urgency}</span>}
            </div>
          )}

          <div className="mt-8 inline-flex rounded-full border border-gray-200 bg-[#F8FAFC] p-1">
            {[["month", "Monthly"], ["year", "Yearly"]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setInterval(key)}
                className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                  interval === key ? "bg-[#00A86B] text-white shadow-sm" : "text-gray-500 hover:text-[#0B0F19]"
                }`}
              >
                {label}
                {key === "year" && <span className={`ml-2 text-[10px] font-bold ${interval === "year" ? "text-white/80" : "text-[#00A86B]"}`}>Save 12%</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const featured = plan.slug === HIGHLIGHT_SLUG;
            const price = interval === "month" ? plan.month : plan.year;
            return (
              <div
                key={plan.slug}
                className={`relative flex flex-col rounded-2xl bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg ${
                  featured ? "border-2 border-[#00A86B] shadow-md" : "border border-gray-200 shadow-sm"
                }`}
              >
                {featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#00A86B] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    Most popular
                  </span>
                )}
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#064E3B]">{plan.name}</h3>
                <p className="mt-2 min-h-[40px] text-sm text-gray-500">{plan.tagline}</p>

                <div className="mt-4">
                  {plan.month === 0 ? (
                    <span className="text-4xl font-bold text-[#0B0F19]">Free</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold tracking-tight text-[#0B0F19]">{naira(price)}</span>
                      <span className="text-sm text-gray-400"> / {interval}</span>
                      <p className="mt-1 min-h-[16px] text-xs text-gray-400">
                        {interval === "year" ? `${savingPercent(plan)}% cheaper than monthly` : "Billed monthly"}
                      </p>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => (plan.month === 0 ? handleRegister() : navigate("/pricing"))}
                  className={`mt-6 w-full cursor-pointer rounded-md px-4 py-2.5 text-sm font-medium transition hover:opacity-90 ${
                    featured ? "bg-[#00A86B] text-white" : "border border-gray-300 text-[#0B0F19] hover:bg-gray-100"
                  }`}
                >
                  {plan.month === 0 ? "Get started free" : `Choose ${plan.name}`}
                </button>

                <ul className="mt-6 space-y-3 border-t border-gray-100 pt-6 text-sm text-gray-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check size={16} className="mt-0.5 shrink-0 text-[#00A86B]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link to="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-[#064E3B] hover:underline">
            Compare all features <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}