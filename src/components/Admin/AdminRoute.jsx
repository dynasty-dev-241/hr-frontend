// src/components/AdminRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { decodeToken, isTokenExpired } from './../../lib/jwt.js';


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
  const token = localStorage.getItem('authToken');

  if (!isAuthenticated || !token || isTokenExpired(token)) {
    return <Navigate to="/login" replace />;
  }

  const decoded = decodeToken(token);

  // Read roles array or string from the token payload
  const userRoles = decoded?.roles || decoded?.role || [];
  const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];

  const isAdmin = rolesArray.includes('admin') || rolesArray.includes('super_admin');

  if (!isAdmin) {
    // Signed in, but not an admin — send them to their normal dashboard
    // rather than back to login.
    return <Navigate to="/dashboard" replace />;
  }

  return children;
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