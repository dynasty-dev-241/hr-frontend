// Updating AuthContext with subscriptions functionality


import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { decodeToken, isTokenExpired } from "../lib/jwt";
import { getMySubscription } from "../api/subscriptions";
import { AUTH_CHANGED } from "../lib/authEvents";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [subscription, setSubscription] = useState(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [subscriptionError, setSubscriptionError] = useState(null);

  const loadUserFromToken = useCallback(async () => {
    const token = localStorage.getItem("authToken");

    if (!token || isTokenExpired(token)) {
      setUser(null);
      setSubscription(null);
      setSubscriptionError(null);
      setLoading(false);
      setSubscriptionLoading(false);
      return;
    }

    const payload = decodeToken(token);

    if (!payload) {
      setUser(null);
      setSubscription(null);
      setLoading(false);
      setSubscriptionLoading(false);
      return;
    }

    setUser({
      id: payload.userId,
      roles: payload.roles ?? [],
      email: payload.email,
      verified: payload.verified,
    });

    setLoading(false);
    setSubscriptionLoading(true);
    setSubscriptionError(null);

    try {
      const data = await getMySubscription();

      setSubscription({
        subscription: data.subscription,
        plan: data.plan,
        entitlements: data.entitlements,
        isPaid: data.isPaid,
      });
    } catch (error) {
      console.error("Failed to load subscription:", error);
      setSubscription(null);
      setSubscriptionError(error.message);
    } finally {
      setSubscriptionLoading(false);
    }
  }, []);

  // useEffect(() => {
  //   loadUserFromToken();

  //   window.addEventListener("storage", loadUserFromToken);

  //   return () => {
  //     window.removeEventListener("storage", loadUserFromToken);
  //   };
  // }, [loadUserFromToken]);

  useEffect(() => {
  loadUserFromToken();

  window.addEventListener("storage", loadUserFromToken);
  window.addEventListener(AUTH_CHANGED, loadUserFromToken);

  return () => {
    window.removeEventListener("storage", loadUserFromToken);
    window.removeEventListener(AUTH_CHANGED, loadUserFromToken);
  };
}, [loadUserFromToken]);

  const refreshSubscription = useCallback(async () => {
    setSubscriptionLoading(true);
    setSubscriptionError(null);

    try {
      const data = await getMySubscription();

      setSubscription({
        subscription: data.subscription,
        plan: data.plan,
        entitlements: data.entitlements,
        isPaid: data.isPaid,
      });

      return data;
    } catch (error) {
      setSubscriptionError(error.message);
      throw error;
    } finally {
      setSubscriptionLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refetchUser: loadUserFromToken,

        subscription,
        subscriptionLoading,
        subscriptionError,
        refreshSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const authHeaders = (extra = {}) => {
  const token = localStorage.getItem("authToken");

  return token
    ? { ...extra, Authorization: `Bearer ${token}` }
    : extra;
};

export const useAuth = () => useContext(AuthContext);



// // src/context/AuthContext.jsx
// import React, { createContext, useContext, useEffect, useState } from 'react';
// import { decodeToken, isTokenExpired } from '../lib/jwt';

// const AuthContext = createContext(null);

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const loadUserFromToken = () => {
//     const token = localStorage.getItem('authToken');

//     if (!token || isTokenExpired(token)) {
//       setUser(null);
//       setLoading(false);
//       return;
//     }

//     const payload = decodeToken(token);
//     if (!payload) {
//       setUser(null);
//       setLoading(false);
//       return;
//     }

//     // Shape this to match what the rest of the app expects to read off
//     // `user` — this mirrors the claims your backend actually signs
//     // (userId, roles, email, verified).
//     setUser({
//       id: payload.userId,
//       roles: payload.roles ?? [],
//       email: payload.email,
//       verified: payload.verified,
//     });
//     setLoading(false);
//   };

//   useEffect(() => {
//     loadUserFromToken();

//     // Keep it in sync if the token changes in another tab, or if you log
//     // out/in without a full page reload.
//     window.addEventListener('storage', loadUserFromToken);
//     return () => window.removeEventListener('storage', loadUserFromToken);
//   }, []);

//   return (
//     <AuthContext.Provider
//       value={{ user, loading, refetchUser: loadUserFromToken }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }


// export const authHeaders = (extra = {}) => {
//   // const token = getToken();
//   const token = localStorage.getItem('authToken')
//   return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
// };
 

// export const useAuth = () => useContext(AuthContext);


// // src/context/AuthContext.jsx
// import React, { createContext, useContext, useEffect, useState } from 'react';
// import { apiFetch } from '../lib/apiClient';
// const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';

// const AuthContext = createContext(null);

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const fetchUser = async () => {
//     const token = localStorage.getItem('authToken');
//     if (!token) {
//       setUser(null);
//       setLoading(false);
//       return;
//     }
    
//     try {
//       // const res = await fetch(`${API_BASE_URL}/auth/me`, {
//       //   headers: { Authorization: `Bearer ${token}` },
//       // });

//       const res = await apiFetch('/auth/me');
//       if (!res) return; // apiFetch already redirected on expiry

//       const data = await res.json();
//       setUser(res.ok ? data.user : null);
//     } catch {
//       setUser(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchUser(); }, []);

//   return (
//     <AuthContext.Provider value={{ user, loading, refetchUser: fetchUser }}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// export const useAuth = () => useContext(AuthContext);