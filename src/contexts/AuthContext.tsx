'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAccessToken } from '@/src/services/api';
import { CompanyProfile, User } from '@/src/types';

interface AuthContextValue {
  user: User | null;
  company: CompanyProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const meRes = await api.get('/auth/me');
    setUser(meRes.data.data.user);
    setCompany(meRes.data.data.company || null);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await api.post('/auth/refresh');
      const token: string | undefined = res.data?.data?.accessToken;
      if (token) {
        setAccessToken(token);
        await fetchMe();
      } else {
        setAccessToken(null);
        setUser(null);
        setCompany(null);
      }
    } catch {
      setAccessToken(null);
      setUser(null);
      setCompany(null);
    } finally {
      setLoading(false);
    }
  }, [fetchMe]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const res = await api.post('/auth/refresh');
        const token: string | undefined = res.data?.data?.accessToken;
        if (token && active) {
          setAccessToken(token);
          await fetchMe();
        } else if (active) {
          setAccessToken(null);
          setUser(null);
          setCompany(null);
        }
      } catch {
        if (active) {
          setAccessToken(null);
          setUser(null);
          setCompany(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void init();

    const handleExpired = () => {
      setAccessToken(null);
      setUser(null);
      setCompany(null);
    };
    window.addEventListener('cf:auth-expired', handleExpired);
    return () => {
      active = false;
      window.removeEventListener('cf:auth-expired', handleExpired);
    };
  }, [fetchMe]);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const res = await api.post('/auth/login', { email, password });
      const { accessToken, user: loggedInUser } = res.data.data;
      setAccessToken(accessToken);
      setUser(loggedInUser);
      if (loggedInUser.role === 'MERCHANT') {
        try {
          await fetchMe();
        } catch {
          // Non-fatal
        }
      } else {
        setCompany(null);
      }
      return loggedInUser;
    },
    [fetchMe]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      setAccessToken(null);
      setUser(null);
      setCompany(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, company, loading, login, logout, refreshAuth, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
