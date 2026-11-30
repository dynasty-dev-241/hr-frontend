// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ isAuthenticated, children }) {
  const location = useLocation();

  // Several of your routes use <ProtectedRoute> without the isAuthenticated prop
  // (e.g. /employer/create-job). Fall back to the stored token so they don't always bounce to login.
  const authed = isAuthenticated ?? !!localStorage.getItem("authToken");

  if (!authed) {
    const target = encodeURIComponent(location.pathname + location.search + location.hash);
    return <Navigate to={`/login?redirect=${target}`} replace />;
  }

  return children;
}

// import React from 'react';
// import { Navigate, useLocation } from 'react-router-dom';

// export default function ProtectedRoute({ isAuthenticated, children }) {
//   const location = useLocation();
  
//   if (!isAuthenticated) {
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }
  
//   return children;
// }