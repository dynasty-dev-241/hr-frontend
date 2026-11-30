import { useNavigate, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PROMO, cheapestPaidMonthly, naira } from "../data/plans";

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-white px-6 py-24 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-72 w-[48rem] -translate-x-1/2 rounded-full bg-[#00A86B]/10 blur-3xl" />

      <div className="relative">
        {/* Pricing pill: surfaces the subscription model above the fold */}
        <Link
          to="/pricing"
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs font-medium text-gray-600 shadow-sm transition hover:border-[#00A86B]"
        >
          <span className="rounded-full bg-[#00A86B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {PROMO.active ? `Up to ${PROMO.percentOff}% off` : "Plans"}
          </span>
          Free CV creation · Plans from {naira(cheapestPaidMonthly)}/month
          <ArrowRight size={12} />
        </Link>

        <h2 className="mx-auto mt-6 max-w-3xl text-5xl font-bold leading-tight text-[#0B0F19]">
          One Platform for Jobs, CVs, and Career Growth
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">
          Build professional CVs for free, discover verified job opportunities, and connect to the Nigerian labour market, whether you're skilled or unskilled.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button className="cursor-pointer rounded-md bg-[#00A86B] px-6 py-3 font-medium text-white transition hover:opacity-90" onClick={() => navigate("/demo-create-cv")}>
            Create CV
          </button>
          <button className="cursor-pointer rounded-md border border-gray-300 px-6 py-3 text-[#0B0F19] transition hover:bg-gray-100" onClick={() => navigate("/demo-browse-jobs")}>
            Browse Jobs
          </button>
        </div>

        <p className="mt-4 text-sm text-gray-500">
          No card needed to start. <Link to="/pricing" className="font-medium text-[#064E3B] hover:underline">See plans</Link>
        </p>
      </div>
    </section>
  );
}


// import { useNavigate } from "react-router-dom";

// export default function Hero() {

//   const navigate = useNavigate();

//   const CreateCVBtn = () => {
//     window.location.href = "https://google.com";
//   }

//   const BrowseJobsBtn = () => {
//     window.location.href = "/demo-browse-jobs-page";
//   }
//   return (
//     <section className="px-6 py-24 text-center bg-white">
//       <h2 className="text-5xl font-bold leading-tight text-[#0B0F19] max-w-3xl mx-auto">
//         One Platform for Jobs, CVs, and Career Growth
//       </h2>

//       <p className="mt-5 text-gray-600 max-w-2xl mx-auto text-lg">
//         Build professional CVs, discover job opportunities, and connect to the Nigerian labour market—whether you're skilled or unskilled.
//       </p>

//       <div className="mt-8 flex justify-center gap-4">
//         <button className="bg-[#00A86B] text-white px-6 py-3 rounded-md hover:opacity-90 transition font-medium cursor-pointer" onClick={() => navigate("/demo-create-cv")}>
//           Create CV
//         </button>

//         <button className="border border-gray-300 text-[#0B0F19] px-6 py-3 rounded-md hover:bg-gray-100 transition cursor-pointer" onClick={() => navigate("/demo-browse-jobs")}>
//           Browse Jobs
//         </button>
//       </div>
//     </section>
//   );
// }