// import u

// export default function EmployerPortalSideNavLeft() {
//     const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

//     return (
//         <React.Fragment>
//             {/* Mobile backdrop */}
//             {mobileMenuOpen && (
//                 <button
//                     onClick={() => setMobileMenuOpen(false)}
//                     className="fixed inset-0 z-40 bg-black/50 lg:hidden"
//                     aria-label="Close menu"
//                 />
//             )}

//             <button
//                 onClick={() => setMobileMenuOpen(true)}
//                 className="lg:hidden w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600"
//             >
//                 <Menu size={18} />
//             </button>

//             <aside
//                 className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#090b09] text-white border-r border-white/[0.06] flex flex-col transition-transform duration-300 ${mobileMenuOpen
//                     ? 'translate-x-0'
//                     : '-translate-x-full lg:translate-x-0'
//                     }`}
//             >
//                 <div className="h-20 px-6 flex items-center justify-between border-b border-white/[0.06]">
//                     <div className="flex items-center gap-3">
//                         <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center">
//                             <BriefcaseBusiness size={18} className="text-white" />
//                         </div>

//                         <div>
//                             <p className="employer-font text-sm font-extrabold">
//                                 TalentHub<span className="text-green-500">NG</span>
//                             </p>
//                             <p className="text-[10px] text-gray-500 font-medium mt-0.5">
//                                 Employer Portal
//                             </p>
//                         </div>
//                     </div>

//                     <button
//                         onClick={() => setMobileMenuOpen(false)}
//                         className="lg:hidden text-gray-500 hover:text-white"
//                     >
//                         <X size={19} />
//                     </button>
//                 </div>

//                 <div className="px-4 py-6">
//                     <p className="px-3 mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
//                         Workspace
//                     </p>

//                     <nav className="space-y-1">
//                         {navItems.map(({ label, icon: Icon, count }) => {
//                             const active = activeNav === label;

//                             return (
//                                 <button
//                                     key={label}
//                                     onClick={() => {
//                                         setActiveNav(label);
//                                         setMobileMenuOpen(false);
//                                     }}
//                                     className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${active
//                                         ? 'bg-green-600 text-white shadow-lg shadow-green-950/20'
//                                         : 'text-gray-400 hover:text-white hover:bg-white/[0.05]'
//                                         }`}
//                                 >
//                                     <Icon size={17} />

//                                     <span className="flex-1 text-left">{label}</span>

//                                     {count !== undefined && (
//                                         <span
//                                             className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${active
//                                                 ? 'bg-white/15 text-white'
//                                                 : 'bg-white/[0.06] text-gray-500'
//                                                 }`}
//                                         >
//                                             {count}
//                                         </span>
//                                     )}
//                                 </button>
//                             );
//                         })}
//                     </nav>

//                     <p className="px-3 mb-3 mt-9 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-600">
//                         Account
//                     </p>

//                     <nav className="space-y-1">
//                         <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
//                             <Building2 size={17} />
//                             Company profile
//                         </button>

//                         <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all">
//                             <Settings size={17} />
//                             Settings
//                         </button>

//                         <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/[0.05] transition-all" onClick={handleBackToHome}>
//                             <Building2 size={17} />
//                             Back to Dashboard
//                         </button>
//                     </nav>
//                 </div>

//                 <div className="mt-auto p-4 border-t border-white/[0.06]">
//                     <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04]">
//                         <div className="w-9 h-9 rounded-full bg-green-600 flex items-center justify-center text-sm font-extrabold">
//                             {initial}
//                         </div>

//                         <div className="min-w-0 flex-1">
//                             <p className="text-xs font-bold text-white truncate">
//                                 {employerName}
//                             </p>

//                             <div className="flex items-center gap-1 mt-0.5">
//                                 <ShieldCheck size={10} className="text-green-400" />
//                                 <span className="text-[10px] text-green-400 font-semibold">
//                                     Employer
//                                 </span>
//                             </div>
//                         </div>

//                         <button className="text-gray-600 hover:text-gray-300">
//                             <MoreHorizontal size={17} />
//                         </button>
//                     </div>
//                 </div>
//             </aside>
//         </React.Fragment>
//     )
// }