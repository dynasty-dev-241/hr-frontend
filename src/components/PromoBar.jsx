import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PROMO } from "../data/plans";

// Slim announcement strip above the navbar. Hides itself when the promo deadline passes.
export default function PromoBar() {
  if (!PROMO.active) return null;

  return (
    <div className="bg-[#064E3B] px-4 py-2.5 text-center text-sm text-white">
      <Link
        to={`/pricing?promo=${encodeURIComponent(PROMO.code)}`}
        className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-medium hover:underline"
      >
        <span className="rounded-full bg-[#00A86B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
          {PROMO.title}
        </span>
        <span>Up to {PROMO.percentOff}% off all plans</span>
        {PROMO.urgency && <span className="font-bold text-amber-300">· {PROMO.urgency}</span>}
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}