import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { decodeToken, isTokenExpired } from './../../lib/jwt.js';


const REDIRECT_SECONDS = 5;


/**
 * Helper to extract JWT payload without external libraries
 */
const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export default function AdminRoute({ children, isAuthenticated }) {
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  const token = localStorage.getItem('authToken');
  const isSignedIn = isAuthenticated && !!token && !isTokenExpired(token);

  const decoded = isSignedIn ? decodeToken(token) : null;
  const rolesArray = [decoded?.roles || decoded?.role || []].flat();
  const isAdmin = rolesArray.includes('admin') || rolesArray.includes('super_admin');

  const notAdmin = isSignedIn && !isAdmin;

  // Hooks must run before any early return
  useEffect(() => {
    if (!notAdmin || secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [notAdmin, secondsLeft]);

  if (!isSignedIn) return <Navigate to="/login" replace />;
  if (isAdmin) return children;
  if (secondsLeft <= 0) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div role="alert" className="max-w-sm text-center text-white space-y-4">
        <h1 className="text-xl font-semibold">Admins only</h1>
        <p className="text-zinc-400">
          Your account doesn't have access to this page. Taking you to your
          dashboard in {secondsLeft} second{secondsLeft === 1 ? '' : 's'}.
        </p>
        <Link
          to="/dashboard"
          replace
          className="inline-block rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-950"
        >
          Go to dashboard now
        </Link>
      </div>
    </div>
  );
}

// export default function AdminRoute({ children, isAuthenticated }) {
//   const token = localStorage.getItem('authToken');

//   if (!isAuthenticated || !token) {
//     return <Navigate to="/login" replace />;
//   }

//   const decoded = parseJwt(token);

//   // Read roles array or string from the token payload or stored user
//   const userRoles = decoded?.roles || decoded?.role || [];
//   const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];

//   const isAdmin = rolesArray.includes('admin') || rolesArray.includes('super_admin');

//   if (!isAdmin) {
//     // Non-admin user trying to access admin dashboard -> Redirect to normal dashboard
//     return <Navigate to="/dashboard" replace />;
//   }

//   return children;
// }