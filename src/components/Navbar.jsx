import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { handleGoogleLogin, handleRegister, handleLogin } from "../utils/AuthenticationUtilities";

// Hash links use <a href="/#id"> so they also work when the navbar is shown on /pricing.
const LINKS = [
  { label: "Services", href: "/#services" },
  { label: "Pricing", to: "/pricing" },
  { label: "Stories", href: "/#testimonials" },
];

const linkClass = "text-sm font-medium text-gray-600 transition hover:text-[#0B0F19]";

function NavItem({ item, onClick }) {
  return item.to ? (
    <Link to={item.to} onClick={onClick} className={linkClass}>{item.label}</Link>
  ) : (
    <a href={item.href} onClick={onClick} className={linkClass}>{item.label}</a>
  );
}

// Signed-in view: who you are, your plan, and a way back into the app.
function AccountMenu({ user, planName, onNavigate, mobile = false }) {
  const name = localStorage.getItem("userName") || user.email || "My account";

  return (
    <div className={mobile ? "flex flex-col gap-3" : "flex items-center gap-4"}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00A86B]/10 text-sm font-semibold text-[#00A86B]"
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="max-w-[10rem] truncate text-sm font-medium text-[#0B0F19]">{name}</p>
          {planName && <p className="text-xs text-gray-500">{planName} plan</p>}
        </div>
      </div>
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="rounded-md bg-[#00A86B] px-4 py-2 text-center text-sm font-medium text-white hover:opacity-90"
      >
        Go to dashboard
      </Link>
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const { user, loading, subscription } = useAuth();
  const planName = subscription?.plan?.name;

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-xl font-bold text-[#0B0F19]">
          HR <span className="text-[#00A86B]">Nexus</span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => <NavItem key={l.label} item={l} />)}
        </div>

        <div className="hidden min-h-9 items-center justify-end gap-3 md:flex">
          {loading ? (
            // Placeholder so logged-in users don't see "Log In" flash first
            <div className="h-9 w-48 animate-pulse rounded-md bg-gray-100" />
          ) : user ? (
            <AccountMenu user={user} planName={planName} />
          ) : (
            <>
              {/* <button className="cursor-pointer px-4 py-2 text-sm text-[#0B0F19] hover:text-black" onClick={handleLogin}>Log In</button>
              <button className="cursor-pointer rounded-md bg-[#00A86B] px-4 py-2 text-sm text-white hover:opacity-90" onClick={handleRegister}>Register</button> */}
              <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm transition hover:bg-gray-100" onClick={handleGoogleLogin}>Sign in with Google</button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="cursor-pointer rounded-md p-2 text-[#0B0F19] hover:bg-gray-100 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile panel */}
      {open && (
        <div className="space-y-1 border-t border-gray-100 bg-white px-6 pb-5 pt-3 md:hidden">
          {LINKS.map((l) => (
            <div key={l.label} className="py-2"><NavItem item={l} onClick={close} /></div>
          ))}
          {!loading && (
            <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
              {user ? (
                <AccountMenu user={user} planName={planName} onNavigate={close} mobile />
              ) : (
                <>
                  {/* <button className="cursor-pointer rounded-md bg-[#00A86B] px-4 py-2.5 text-sm font-medium text-white" onClick={handleRegister}>Register</button>
                  <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-sm" onClick={handleLogin}>Log In</button> */}
                  <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-sm" onClick={handleGoogleLogin}>Sign in with Google</button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}


// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { Menu, X } from "lucide-react";
// import { handleGoogleLogin, handleRegister, handleLogin } from "../utils/AuthenticationUtilities";

// // Hash links use <a href="/#id"> so they also work when the navbar is shown on /pricing.
// const LINKS = [
//   { label: "Services", href: "/#services" },
//   { label: "Pricing", to: "/pricing" },
//   { label: "Stories", href: "/#testimonials" },
// ];

// const linkClass = "text-sm font-medium text-gray-600 transition hover:text-[#0B0F19]";

// function NavItem({ item, onClick }) {
//   return item.to ? (
//     <Link to={item.to} onClick={onClick} className={linkClass}>{item.label}</Link>
//   ) : (
//     <a href={item.href} onClick={onClick} className={linkClass}>{item.label}</a>
//   );
// }

// export default function Navbar() {
//   const [open, setOpen] = useState(false);
//   const close = () => setOpen(false);

//   return (
//     <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
//       <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
//         <Link to="/" className="text-xl font-bold text-[#0B0F19]">
//           HR <span className="text-[#00A86B]">Nexus</span>
//         </Link>

//         {/* Desktop */}
//         <div className="hidden items-center gap-8 md:flex">
//           {LINKS.map((l) => <NavItem key={l.label} item={l} />)}
//         </div>

//         <div className="hidden items-center gap-3 md:flex">
//           <button className="cursor-pointer px-4 py-2 text-sm text-[#0B0F19] hover:text-black" onClick={handleLogin}>Log In</button>
//           <button className="cursor-pointer rounded-md bg-[#00A86B] px-4 py-2 text-sm text-white hover:opacity-90" onClick={handleRegister}>Register</button>
//           <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm transition hover:bg-gray-100" onClick={handleGoogleLogin}>Sign in with Google</button>
//         </div>

//         {/* Mobile toggle */}
//         <button
//           type="button"
//           className="cursor-pointer rounded-md p-2 text-[#0B0F19] hover:bg-gray-100 md:hidden"
//           aria-label={open ? "Close menu" : "Open menu"}
//           aria-expanded={open}
//           onClick={() => setOpen((o) => !o)}
//         >
//           {open ? <X size={22} /> : <Menu size={22} />}
//         </button>
//       </div>

//       {/* Mobile panel */}
//       {open && (
//         <div className="space-y-1 border-t border-gray-100 bg-white px-6 pb-5 pt-3 md:hidden">
//           {LINKS.map((l) => (
//             <div key={l.label} className="py-2"><NavItem item={l} onClick={close} /></div>
//           ))}
//           <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
//             <button className="cursor-pointer rounded-md bg-[#00A86B] px-4 py-2.5 text-sm font-medium text-white" onClick={handleRegister}>Register</button>
//             <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-sm" onClick={handleLogin}>Log In</button>
//             <button className="cursor-pointer rounded-md border border-gray-300 px-4 py-2.5 text-sm" onClick={handleGoogleLogin}>Sign in with Google</button>
//           </div>
//         </div>
//       )}
//     </nav>
//   );
// }