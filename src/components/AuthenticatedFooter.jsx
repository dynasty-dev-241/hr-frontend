export default function AuthenticatedFooter() {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: "Help & Support", href: "/support" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Feedback", href: "/feedback" },
  ];

  return (
    <footer className="w-full h-full bg-[#0B0F19] text-white border-t border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        
        {/* Left Side: Brand and Context */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="font-semibold tracking-wide text-white/90">HR Nexus Powered by Signup.com.ng</span>
          <span className="hidden sm:inline text-white/20">|</span>
          <p className="text-white/40">
            © {currentYear} • Built for the Nigerian Labour Market 🇳🇬
          </p>
        </div>

        {/* Right Side: Dynamic Array Mapping & Status */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {/* System Status Indicator */}
          <div className="flex items-center gap-2 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[11px] font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            All Systems Operational
          </div>

          {/* Clean Mapped Links */}
          <ul className="flex items-center gap-4 text-white/50">
            {footerLinks.map((link) => (
              <li key={link.label}>
                <a 
                  href={link.href} 
                  className="hover:text-white transition-colors duration-200"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </footer>
  );
}
