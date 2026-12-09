import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink, Outlet } from 'react-router-dom';
import {
  User,
  FileText,
  Briefcase,
  FileUser,
  LogOut,
  Menu,
  X,
  Bell,
  Heart,
  CheckCircle2,
  CreditCard,
  Receipt
} from 'lucide-react';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api/notifications';
import { getWishlist } from '../api/wishlist';
import formatTimeAgo from '../utils/FormatTimeAgo';

function initialsFromName(name) {
  if (!name) return '—';

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function MainLayout({ user, handleLogout }) {
  const navigate = useNavigate();
  const [greeting, setGreeting] = useState('Hello');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting('Good morning');
    else if (hr < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const data = await getNotifications();
      if (!data) return;
      setNotifications(data.data || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const fetchWishlistCount = async () => {
    try {
      const data = await getWishlist();
      if (!data) return;
      setWishlistCount(Array.isArray(data.data) ? data.data.length : 0);
    } catch (error) {
      console.error('Error fetching wishlist count:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchWishlistCount();
  }, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      setNotifications((current) =>
        current.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      await markAllNotificationsRead();
      setNotifications((current) => current.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const NAV_ITEMS = [
    { to: "/dashboard", label: "Overview", icon: <User size={18} />, end: true },
    { to: "/dashboard/cv-builder", label: "Build / Manage CV", icon: <FileText size={18} /> },
    { to: "/dashboard/jobs", label: "Apply for Jobs", icon: <Briefcase size={18} /> },
    {
      to: "/dashboard/wishlist",
      label: "My Wishlist",
      icon: <Heart size={18} />,
      showCount: true,
    },
    { to: "/dashboard/available-templates", label: "See All Templates", icon: <FileUser size={18} /> },
    { to: "/dashboard/become-employer", label: "Become an Employer", icon: <Briefcase size={18} /> },
    { to: "/dashboard/subscription", label: "My Subscription", icon: <CreditCard size={18} /> },
    { to: "/dashboard/payments", label: "Payments", icon: <Receipt size={18} /> },
  ];

  const renderNavLink = (item, onClickExtra) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      onClick={onClickExtra}
      className={({ isActive }) =>
        `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
          ? 'bg-emerald-600 text-white'
          : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
        }`
      }
    >
      {item.icon}
      <span className="flex-1">{item.label}</span>

      {item.showCount && wishlistCount > 0 && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/15 text-white">
          {wishlistCount}
        </span>
      )}
    </NavLink>
  );

  return (
    <div className="flex h-screen bg-slate-50 text-black font-sans relative overflow-hidden">
      {/* SIDEBAR */}
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-black text-white flex-col justify-between p-6 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-10">
            <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">
              H
            </div>

            <span className="text-xl font-bold tracking-wider" onClick={() => navigate("/")}>
              HR<span className="text-emerald-500">Nexus</span>
            </span>
          </div>

          <nav className="space-y-2">
            {NAV_ITEMS.map((item) => renderNavLink(item))}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <aside
            className="absolute left-0 top-0 h-full w-64 bg-black text-white p-6 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">
                    H
                  </div>

                  <span className="text-xl font-bold tracking-wider" onClick={() => navigate("/dashboard")}>
                    HR<span className="text-emerald-500">Nexus</span>
                  </span>
                </div>

                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>

              <nav className="space-y-2">
                {NAV_ITEMS.map((item) =>
                  renderNavLink(item, () => setIsMobileMenuOpen(false))
                )}
              </nav>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400"
            >
              <LogOut size={18} />
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-4 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="md:hidden p-2 rounded hover:bg-zinc-100"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <h1 className="text-lg md:text-2xl font-bold tracking-tight truncate">
                {greeting},{" "}
                <span className="text-emerald-600">{user.name}</span> 👋
              </h1>

              <p className="hidden sm:block text-xs text-gray-500 mt-0.5">
                Welcome back to your career portal.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-emerald-500 rounded-full ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white shadow-xl z-40 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100">
                    <p className="text-sm font-bold text-zinc-950">Notifications</p>

                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-bold text-emerald-600">{unreadCount} unread</span>
                      )}

                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllAsRead}
                          className="text-[11px] font-semibold text-zinc-500 hover:text-emerald-600 transition-colors"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {loadingNotifications && (
                      <p className="px-4 py-6 text-sm text-zinc-400 text-center">Loading…</p>
                    )}

                    {!loadingNotifications && notifications.length === 0 && (
                      <p className="px-4 py-6 text-sm text-zinc-400 text-center">No notifications yet.</p>
                    )}

                    {!loadingNotifications && notifications.map((n) => (
                      <button
                        key={n._id}
                        onClick={() => !n.read && handleMarkAsRead(n._id)}
                        title={n.read ? undefined : 'Click to mark as read'}
                        className={`w-full flex items-start gap-3 text-left px-4 py-3 border-b border-zinc-50 hover:bg-zinc-50 transition ${n.read ? '' : 'bg-emerald-50/40 cursor-pointer'
                          }`}
                      >
                        <span className="mt-1.5 shrink-0">
                          {n.read ? (
                            <CheckCircle2 size={14} className="text-zinc-300" />
                          ) : (
                            <span className="block w-2 h-2 rounded-full bg-emerald-500" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-zinc-800 leading-snug">{n.message}</p>
                          <p className="text-[11px] text-zinc-400 mt-1">{formatTimeAgo(n.createdAt)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">
                {user.name}
              </p>

              <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-medium">
                {user.role}
              </span>
            </div>

            <div className="h-10 w-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold border-2 border-emerald-500">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <div className="p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}




// import React, { useState, useEffect } from 'react';
// import { useNavigate, NavLink, Outlet } from 'react-router-dom';
// import {
//   User,
//   FileText,
//   Briefcase,
//   FileUser,
//   LogOut,
//   Menu,
//   X,
// } from 'lucide-react';

// export default function MainLayout({ user, handleLogout }) {
//   const navigate = useNavigate();
//   const [greeting, setGreeting] = useState('Hello');
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

//   useEffect(() => {
//     const hr = new Date().getHours();
//     if (hr < 12) setGreeting('Good morning');
//     else if (hr < 17) setGreeting('Good afternoon');
//     else setGreeting('Good evening');
//   }, []);

//   const NAV_ITEMS = [
//     { to: "/dashboard", label: "Overview", icon: <User size={18} />, end: true },
//     { to: "/dashboard/cv-builder", label: "Build / Manage CV", icon: <FileText size={18} /> },
//     { to: "/dashboard/jobs", label: "Apply for Jobs", icon: <Briefcase size={18} /> },
//     { to: "/dashboard/available-templates", label: "See All Templates", icon: <FileUser size={18} /> },
//     { to: "/dashboard/become-employer", label: "Become an Employer",  icon: <Briefcase size={18} />}
//   ];

//   return (
//     <div className="flex h-screen bg-slate-50 text-black font-sans relative overflow-hidden">
//       {/* SIDEBAR */}
//       {/* Desktop Sidebar */}
//       <aside className="hidden md:flex w-64 bg-black text-white flex-col justify-between p-6 shrink-0">
//         <div>
//           <div className="flex items-center gap-2 mb-10">
//             <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">
//               H
//             </div>

//             <span className="text-xl font-bold tracking-wider" onClick={() => navigate("/")}>
//               HR<span className="text-emerald-500">Nexus</span>
//             </span>
//           </div>

//           {/* <nav className="space-y-2">
//             <NavLink
//               to="/dashboard"
//               end
//               className={({ isActive }) =>
//                 `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
//                   ? 'bg-emerald-600 text-white'
//                   : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
//                 }`
//               }
//             >
//               <User size={18} />
//               Overview
//             </NavLink>

//             <NavLink
//               to="/dashboard/cv-builder"
//               className={({ isActive }) =>
//                 `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
//                   ? 'bg-emerald-600 text-white'
//                   : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
//                 }`
//               }
//             >
//               <FileText size={18} />
//               Build / Manage CV
//             </NavLink>

//             <NavLink
//               to="/dashboard/jobs"
//               className={({ isActive }) =>
//                 `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
//                   ? 'bg-emerald-600 text-white'
//                   : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
//                 }`
//               }
//             >
//               <Briefcase size={18} />
//               Apply for Jobs
//             </NavLink>

//             <NavLink
//               to="/dashboard/available-templates"
//               className={({ isActive }) =>
//                 `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
//                   ? 'bg-emerald-600 text-white'
//                   : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
//                 }`
//               }
//             >
//               <FileUser size={18} />
//               See All Templates
//             </NavLink>
//           </nav> */}
//           <nav className="space-y-2">
//             {NAV_ITEMS.map((item) => (
//               <NavLink
//                 key={item.to}
//                 to={item.to}
//                 end={item.end}
//                 className={({ isActive }) =>
//                   `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
//                     ? 'bg-emerald-600 text-white'
//                     : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
//                   }`
//                 }
//               >
//                 {item.icon}
//                 {item.label}
//               </NavLink>
//             ))}
//           </nav>
//         </div>

//         <button
//           onClick={handleLogout}
//           className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
//         >
//           <LogOut size={18} />
//           Logout
//         </button>
//       </aside>

//       {/* Mobile Sidebar */}
//       {isMobileMenuOpen && (
//         <div
//           className="fixed inset-0 bg-black/50 z-50 md:hidden"
//           onClick={() => setIsMobileMenuOpen(false)}
//         >
//           <aside
//             className="absolute left-0 top-0 h-full w-64 bg-black text-white p-6 flex flex-col justify-between"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div>
//               <div className="flex items-center justify-between mb-10">
//                 <div className="flex items-center gap-2">
//                   <div className="h-8 w-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-black">
//                     H
//                   </div>

//                   <span className="text-xl font-bold tracking-wider" onClick={() => navigate("/dashboard")}>
//                     HR<span className="text-emerald-500">Nexus</span>
//                   </span>
//                 </div>

//                 <button
//                   onClick={() => setIsMobileMenuOpen(false)}
//                   className="text-gray-400 hover:text-white"
//                 >
//                   <X size={22} />
//                 </button>
//               </div>

//               <nav className="space-y-2">
//                 {[
//                   {
//                     to: "/dashboard",
//                     label: "Overview",
//                     icon: <User size={18} />,
//                     end: true,
//                   },
//                   {
//                     to: "/dashboard/cv-builder",
//                     label: "Build / Manage CV",
//                     icon: <FileText size={18} />,
//                   },
//                   {
//                     to: "/dashboard/jobs",
//                     label: "Apply for Jobs",
//                     icon: <Briefcase size={18} />,
//                   },
//                   {
//                     to: "/dashboard/available-templates",
//                     label: "See All Templates",
//                     icon: <FileUser size={18} />,
//                   },
//                   {
//                     to: "/dashboard/become-employer",
//                     label: "Become an Employer",
//                     icon: <Briefcase size={18} />,
//                   },
//                 ].map((item) => (
//                   <NavLink
//                     key={item.to}
//                     to={item.to}
//                     end={item.end}
//                     onClick={() => setIsMobileMenuOpen(false)}
//                     className={({ isActive }) =>
//                       `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${isActive
//                         ? "bg-emerald-600 text-white"
//                         : "text-gray-400 hover:bg-zinc-900 hover:text-white"
//                       }`
//                     }
//                   >
//                     {item.icon}
//                     {item.label}
//                   </NavLink>
//                 ))}
//               </nav>
//             </div>

//             <button
//               onClick={handleLogout}
//               className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-400 hover:text-red-400"
//             >
//               <LogOut size={18} />
//               Logout
//             </button>
//           </aside>
//         </div>
//       )}

//       {/* MAIN CONTENT */}
//       <main className="flex-1 flex flex-col overflow-y-auto">
//         <header className="bg-white border-b border-gray-200 px-4 md:px-6 lg:px-8 py-4 flex justify-between items-center sticky top-0 z-10">
//           <div className="flex items-center gap-3 min-w-0">
//             <button
//               className="md:hidden p-2 rounded hover:bg-zinc-100"
//               onClick={() => setIsMobileMenuOpen(true)}
//             >
//               <Menu size={22} />
//             </button>

//             <div className="min-w-0">
//               <h1 className="text-lg md:text-2xl font-bold tracking-tight truncate">
//                 {greeting},{" "}
//                 <span className="text-emerald-600">{user.name}</span> 👋
//               </h1>

//               <p className="hidden sm:block text-xs text-gray-500 mt-0.5">
//                 Welcome back to your career portal.
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-3">
//             <div className="hidden sm:block text-right">
//               <p className="text-sm font-semibold">
//                 {user.name}
//               </p>

//               <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-medium">
//                 {user.role}
//               </span>
//             </div>

//             <div className="h-10 w-10 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold border-2 border-emerald-500">
//               {user.name?.charAt(0)?.toUpperCase() || "U"}
//             </div>
//           </div>
//         </header>

//         <div className="p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-8">
//           <Outlet />
//         </div>
//       </main>
//     </div>
//   );
// }