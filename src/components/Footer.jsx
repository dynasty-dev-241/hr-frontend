import { Link } from "react-router-dom";

export default function Footer() {
  const linkClass = "transition hover:text-white";

  return (
    <footer className="bg-[#0B0F19] px-6 py-12 text-white" id="footer">
      <div className="mx-auto grid max-w-6xl gap-8 text-sm md:grid-cols-4">
        {/* Brand */}
        <div>
          <h3 className="text-lg font-bold">HR Nexus</h3>
          <p className="mt-3 leading-relaxed text-white/60">
            A modern platform for CV building, job discovery, and career growth in Nigeria. <br /> <br /> HR Nexus is powered by Signup.com.ng
          </p>
        </div>

        {/* Product */}
        <div>
          <h4 className="mb-3 font-semibold">Product</h4>
          <ul className="space-y-2 text-white/60">
            <li><a href="/#services" className={linkClass}>CV Builder</a></li>
            <li><a href="/#services" className={linkClass}>Job Matching</a></li>
            <li><a href="/#services" className={linkClass}>Employer Portal</a></li>
            <li><a href="/#services" className={linkClass}>Skill Development</a></li>
            <li><Link to="/pricing" className={linkClass}>Pricing</Link></li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="mb-3 font-semibold">Company</h4>
          <ul className="space-y-2 text-white/60">
            <li>About</li>
            <li>Careers</li>
            <li>Contact</li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="mb-3 font-semibold">Legal</h4>
          <ul className="space-y-2 text-white/60">
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between border-t border-white/10 pt-6 text-xs text-white/50 md:flex-row">
        <p>© {new Date().getFullYear()} HR Nexus. All rights reserved.</p>
        <p>Built for the Nigerian Labour Market 🇳🇬</p>
      </div>
    </footer>
  );
}