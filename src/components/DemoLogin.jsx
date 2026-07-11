import React from 'react';
import { Lock, X, ArrowLeft } from 'lucide-react';
import { handleGoogleLogin, handleLogin, handleBackToHome } from "../utils/AuthenticationUtilities";

export default function LoginPage() {
  return (
    <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Premium subtle background gradient ambient radial spots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* CORE AUTH CONTAINER INTERACTIVE BOX */}
      <div className="bg-white p-8 rounded-2xl max-w-md w-full relative shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-zinc-100/80 transition-all duration-300">
        
        {/* CLOSING BUTTON ACTION (X) */}
        <button 
          onClick={handleBackToHome}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-all duration-200 group"
          title="Close and return to home"
        >
          <X size={18} className="group-hover:rotate-90 transition-transform duration-200" />
        </button>

        {/* HERO ICON PROFILE DECORATION */}
        <div className="space-y-5 text-center">
          <div className="mx-auto h-14 w-14 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Lock size={24} className="stroke-[2.25]" />
          </div>
          
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-zinc-900 tracking-tight">HR Nexus</h2>
            <p className="text-sm text-zinc-500 font-medium max-w-[280px] mx-auto">
              <b>You have to sign in to continue...</b> <br /> Please sign in to start creating Cvs and applying for jobs.
            </p>
          </div>
        </div>

        {/* RESTRUCTURED THREE BUTTON INTERACTIVE CONTROL STACK */}
        <div className="mt-8 space-y-3">
          
          {/* PRIMARY BUTTON: ACTION SIGN IN */}
          <button
            onClick={handleLogin}
            className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide shadow-md shadow-emerald-600/10 hover:shadow-lg hover:shadow-emerald-600/20 transition-all duration-150 cursor-pointer flex items-center justify-center gap-2"
          >
            Sign In to Account
          </button>

          {/* SECONDARY BUTTON: GOOGLE AUTH */}
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-white hover:bg-zinc-50 active:bg-zinc-100 text-zinc-900 border-2 border-zinc-200/80 py-3.5 px-4 rounded-xl font-bold text-sm tracking-wide transition-all duration-150 cursor-pointer flex items-center justify-center gap-2.5"
          >
            {/* Custom vector styling representation markup for Google symbol */}
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* SEPARATOR DIVIDER LINES */}
          <div className="flex items-center py-2">
            <div className="flex-1 border-t border-zinc-100" />
            <span className="px-3 text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Or</span>
            <div className="flex-1 border-t border-zinc-100" />
          </div>

          {/* TERTIARY BUTTON: RETURN NAVIGATION BACK */}
          <button
            onClick={handleBackToHome}
            className="w-full bg-zinc-100 hover:bg-zinc-200 active:bg-zinc-300 text-zinc-800 py-3 px-4 rounded-xl font-semibold text-xs transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Back to Home Screen</span>
          </button>

        </div>

        {/* FOOTER METADATA SECURITY DISCLAIMER */}
        <div className="mt-6 text-center">
          <p className="text-[11px] text-zinc-400 font-medium">
            Protected by enterprise end-to-end cloud encryption.
          </p>
        </div>

      </div>
    </div>
  );
}