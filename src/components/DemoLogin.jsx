import React from 'react';
import { Lock } from 'lucide-react';
import { handleGoogleLogin, handleLogin } from "../utils/AuthenticationUtilities";

export default function LoginPage() {
  return (
    <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl max-w-sm w-full space-y-6 text-center shadow-2xl">
        <div className="mx-auto h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
          <Lock size={24} />
        </div>
        <h2 className="text-2xl font-bold text-zinc-900">HR Nexus Auth</h2>
        <p>You have to sign in to continue...</p>
        <div className="flex gap-4">
          <div className="flex justify-center gap-4 w-full">
            <button
              onClick={handleLogin}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              Sign In
            </button>

            <button
              onClick={handleGoogleLogin}
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors cursor-pointer px-4 py-2"
            >
              Sign In with Google
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}