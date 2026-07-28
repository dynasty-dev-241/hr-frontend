export default function Footer() {
  return (
    <footer className="bg-[#0B0F19] text-white px-6 py-12">
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8 text-sm">
        
        {/* Later on, as it grows, turn them into a list and map through all links  */}
        {/* Brand */}
        <div>
          <h3 className="text-lg font-bold">HR Nexus</h3>
          <p className="mt-3 text-white/60 leading-relaxed">
            A modern platform for CV building, job discovery, and career growth in Nigeria. <br /> <br /> HR Nexus is powered by Signup.com.ng
          </p>
        </div>

        {/* Product */}
        <div>
          <h4 className="font-semibold mb-3">Product</h4>
          <ul className="space-y-2 text-white/60">
            <li>CV Builder</li>
            <li>Job Matching</li>
            <li>Employer Portal</li>
            <li>Skill Development</li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-white/60">
            <li>About</li>
            <li>Careers</li>
            <li>Contact</li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="font-semibold mb-3">Legal</h4>
          <ul className="space-y-2 text-white/60">
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mt-10 border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center text-white/50 text-xs">
        <p>
          © {new Date().getFullYear()} HR Nexus. All rights reserved.
        </p>

        <p>
          Built for the Nigerian Labour Market 🇳🇬
        </p>
      </div>
    </footer>
  );
}