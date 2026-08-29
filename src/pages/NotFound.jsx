import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6">
            {/* Brand Header */}
            <header className="max-w-7xl w-full mx-auto">
                <Link to="/" className="text-xl font-bold tracking-wider text-emerald-500 hover:text-emerald-400 transition-colors">
                    HR-Nexus
                </Link>
            </header>

            {/* Main Content */}
            <main className="max-w-2xl mx-auto text-center my-auto py-12">
                <span className="text-emerald-500 font-mono text-sm tracking-widest uppercase font-semibold">
                    Error 404
                </span>
                <h1 className="text-4xl sm:text-6xl font-extrabold text-white mt-2 mb-4">
                    Page Not Found
                </h1>
                <p className="text-zinc-400 text-lg mb-8">
                    Oops! It seems that page does not exist yet. You might have mistyped the address or the page has moved.
                </p>

                {/* Action Suggestions */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 text-left mb-8 shadow-xl">
                    <h2 className="text-emerald-400 font-semibold text-lg mb-4 text-center">
                        Did you mean to go to one of these?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Link
                            to="/dashboard/cv-builder"
                            className="flex flex-col p-4 rounded-xl bg-black border border-zinc-800 hover:border-emerald-500 transition-all group"
                        >
                            <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                CV Builder →
                            </span>
                            <span className="text-zinc-400 text-sm mt-1">
                                Create and edit your professional resume.
                            </span>
                        </Link>

                        <Link
                            to="/dashboard/employer"
                            className="flex flex-col p-4 rounded-xl bg-black border border-zinc-800 hover:border-emerald-500 transition-all group"
                        >
                            <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                Employer Portal →
                            </span>
                            <span className="text-zinc-400 text-sm mt-1">
                                Post jobs and manage candidates.
                            </span>
                        </Link>

                        <Link
                            to="/demo-browse-jobs"
                            className="flex flex-col p-4 rounded-xl bg-black border border-zinc-800 hover:border-emerald-500 transition-all group"
                        >
                            <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                Browse Jobs →
                            </span>
                            <span className="text-zinc-400 text-sm mt-1">
                                Explore open positions across industries.
                            </span>
                        </Link>

                        <Link
                            to="/templates"
                            className="flex flex-col p-4 rounded-xl bg-black border border-zinc-800 hover:border-emerald-500 transition-all group"
                        >
                            <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                Template Gallery →
                            </span>
                            <span className="text-zinc-400 text-sm mt-1">
                                Find customizable CV templates.
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Global Nav Fallbacks */}
                <div className="flex flex-wrap items-center justify-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-3 rounded-lg border border-zinc-700 font-medium text-white hover:bg-zinc-900 transition-colors"
                    >
                        Go Back
                    </button>
                    <Link
                        to="/"
                        className="px-6 py-3 rounded-lg bg-emerald-500 text-black font-semibold hover:bg-emerald-400 transition-colors"
                    >
                        Back to Home
                    </Link>
                    
                </div>
            </main>

            {/* Footer */}
            <footer className="text-center text-zinc-600 text-sm py-4">
                Need help? Contact support if you believe this is a bug.
            </footer>
        </div>
    );
}