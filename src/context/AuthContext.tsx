import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';
import type { AdminLoginResponse } from '../types';

interface AdminUser {
  _id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  admin: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Clean up any legacy localStorage admin session
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');

    const savedToken = sessionStorage.getItem('adminToken');
    const savedUser = sessionStorage.getItem('adminUser');
    if (savedToken && savedToken !== 'undefined' && savedToken !== 'null' && savedUser) {
      try {
        setToken(savedToken);
        setAdmin(JSON.parse(savedUser));
      } catch {
        sessionStorage.removeItem('adminToken');
        sessionStorage.removeItem('adminUser');
      }
    } else {
      sessionStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminUser');
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<AdminLoginResponse | any>('/admin/auth/login', { email, password });
    const data = res.data as any;
    const newToken = data?.access_token || data?.token;
    if (!newToken) {
      throw new Error('Invalid login response from server');
    }
    const rawAdmin = data?.admin || {};
    const newAdmin: AdminUser = {
      _id: rawAdmin._id || rawAdmin.id || '',
      email: rawAdmin.email || email,
      name: rawAdmin.name || 'Admin',
    };
    setToken(newToken);
    setAdmin(newAdmin);
    sessionStorage.setItem('adminToken', newToken);
    sessionStorage.setItem('adminUser', JSON.stringify(newAdmin));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminUser');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: !!token,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
