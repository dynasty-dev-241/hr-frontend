import { Link } from "react-router-dom";
import { handleGoogleLogin, handleRegister } from "../utils/AuthenticationUtilities";
import { PROMO } from "../data/plans";

export default function CTA() {
  return (
    <section className="bg-[#064E3B] px-6 py-24 text-center">
      <h3 className="text-4xl font-bold text-white">Start Your Career Journey Today</h3>

      <p className="mx-auto mt-4 max-w-xl text-white/80">
        Sign in once and instantly access CV tools, job opportunities, and employer connections. Start free and upgrade only when you need full access.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button className="cursor-pointer rounded-md bg-black px-6 py-3 text-white transition hover:opacity-90" onClick={handleGoogleLogin}>
          Continue with Google
        </button>
        <button className="cursor-pointer rounded-md bg-white px-6 py-3 font-medium text-[#064E3B] transition hover:bg-gray-100" onClick={handleRegister}>
          Create Account
        </button>
        <Link to="/pricing" className="rounded-md border border-white/30 px-6 py-3 text-white transition hover:bg-white/10">
          View Plans
        </Link>
      </div>

      <p className="mt-4 text-sm text-white/60">
        It takes less than 30 seconds to get started
        {PROMO.active && ` · ${PROMO.title}: up to ${PROMO.percentOff}% off plans`}
      </p>
    </section>
  );
}


// import { handleGoogleLogin, handleRegister } from "../utils/AuthenticationUtilities";

// export default function CTA() {
//   return (
//     <section className="px-6 py-24 text-center bg-[#064E3B]">
//       <h3 className="text-4xl font-bold text-white">
//         Start Your Career Journey Today
//       </h3>

//       <p className="mt-4 text-white/80 max-w-xl mx-auto">
//         Sign in once and instantly access CV tools, job opportunities, and employer connections.
//       </p>

//       <div className="mt-8 flex justify-center gap-4 flex-wrap">
//         <button className="bg-black text-white px-6 py-3 rounded-md hover:opacity-90 transition cursor-pointer" onClick={handleGoogleLogin}>
//           Continue with Google
//         </button>

//         <button className="bg-white text-[#064E3B] px-6 py-3 rounded-md hover:bg-gray-100 transition font-medium cursor-pointer" onClick={handleRegister}>
//           Create Account
//         </button>
//       </div>

//       <p className="mt-4 text-white/60 text-sm">
//         It takes less than 30 seconds to get started
//       </p>
//     </section>
//   );
// }