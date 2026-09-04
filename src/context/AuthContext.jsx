// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/apiClient';
const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    if (tokenExpiredError) {

    }
    try {
      // const res = await fetch(`${API_BASE_URL}/auth/me`, {
      //   headers: { Authorization: `Bearer ${token}` },
      // });

      const res = await apiFetch('/auth/me');
      if (!res) return; // apiFetch already redirected on expiry

      const data = await res.json();
      setUser(res.ok ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUser(); }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refetchUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);