import { handleGoogleLogin, handleRegister, handleLogin } from "../utils/AuthenticationUtilities";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b bg-white">
      <h1 className="text-xl font-bold text-[#0B0F19]">
        HR Nexus
      </h1>

      <div className="flex gap-3 items-center">
        <button className="px-4 py-2 text-sm text-[#0B0F19] hover:text-black cursor-pointer" onClick={handleLogin}>
          Log In
        </button>

        <button className="px-4 py-2 text-sm bg-[#00A86B] text-white rounded-md hover:opacity-90 cursor-pointer" onClick={handleRegister}>
          Register
        </button>

        <button className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition cursor-pointer" onClick={handleGoogleLogin}>
          Sign in with Google
        </button>
      </div>
    </nav>
  );
}