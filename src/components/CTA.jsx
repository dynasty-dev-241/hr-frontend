import { handleGoogleLogin, handleRegister } from "../utils/AuthenticationUtilities";

export default function CTA() {
  return (
    <section className="px-6 py-24 text-center bg-[#064E3B]">
      <h3 className="text-4xl font-bold text-white">
        Start Your Career Journey Today
      </h3>

      <p className="mt-4 text-white/80 max-w-xl mx-auto">
        Sign in once and instantly access CV tools, job opportunities, and employer connections.
      </p>

      <div className="mt-8 flex justify-center gap-4 flex-wrap">
        <button className="bg-black text-white px-6 py-3 rounded-md hover:opacity-90 transition cursor-pointer" onClick={handleGoogleLogin}>
          Continue with Google
        </button>

        <button className="bg-white text-[#064E3B] px-6 py-3 rounded-md hover:bg-gray-100 transition font-medium cursor-pointer" onClick={handleRegister}>
          Create Account
        </button>
      </div>

      <p className="mt-4 text-white/60 text-sm">
        It takes less than 30 seconds to get started
      </p>
    </section>
  );
}