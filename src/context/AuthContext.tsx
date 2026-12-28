import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';
import { checkIsAuthorizedAdmin } from '../services/dataService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  isConfigured: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      setAdminChecked(true);
      return;
    }

    const client = supabase;
    let active = true;

    const verifyUser = async (nextUser: User | null) => {
      if (!active) return;
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdmin(false);
        setAdminChecked(true);
        return;
      }

      try {
        const authorized = await checkIsAuthorizedAdmin(nextUser.id);
        if (!active) return;
        if (!authorized) {
          // Unauthorized authenticated users are signed out immediately
          await client.auth.signOut().catch(() => undefined);
          setUser(null);
          setIsAdmin(false);
          setAdminChecked(true);
          return;
        }
        setIsAdmin(true);
        setAdminChecked(true);
      } catch {
        if (!active) return;
        setIsAdmin(false);
        setAdminChecked(true);
      }
    };

    client.auth
      .getSession()
      .then(({ data }) => {
        void verifyUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setIsAdmin(false);
        setAuthReady(true);
        setAdminChecked(true);
      });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        void verifyUser(session?.user ?? null);
      }, 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signInWithPassword = async (email: string, password: string) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Invalid email or password.');
    }

    const authorized = await checkIsAuthorizedAdmin(data.user.id);
    if (!authorized) {
      await client.auth.signOut();
      setUser(null);
      setIsAdmin(false);
      setAdminChecked(true);
      throw new Error('You are not authorized to access the admin panel.');
    }

    setUser(data.user);
    setIsAdmin(true);
    setAdminChecked(true);
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
    setAdminChecked(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        adminChecked,
        isConfigured: isSupabaseConfigured,
        signInWithPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
