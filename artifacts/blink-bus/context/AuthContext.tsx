import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Company, User } from '@/types';
import { DEMO_COMPANY, DEMO_USER } from '@/utils/demo-data';

interface AuthState {
  user: User | null;
  company: Company | null;
  isLoading: boolean;
  isDemo: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<boolean>;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
}

type AuthContextValue = AuthState & AuthActions;

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = '@blink_bus_auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    company: null,
    isLoading: true,
    isDemo: false,
  });

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY).then(raw => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as { user: User; company: Company; isDemo: boolean };
          setState({ user: saved.user, company: saved.company, isLoading: false, isDemo: saved.isDemo });
        } catch {
          setState(s => ({ ...s, isLoading: false }));
        }
      } else {
        setState(s => ({ ...s, isLoading: false }));
      }
    });
  }, []);

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    if (!email.trim()) return false;
    const user: User = {
      id: 'user-live',
      name: email.split('@')[0] ?? 'User',
      email,
      role: 'owner',
      companyId: DEMO_COMPANY.id,
    };
    const payload = { user, company: DEMO_COMPANY, isDemo: false };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    setState({ user, company: DEMO_COMPANY, isLoading: false, isDemo: false });
    return true;
  }, []);

  const loginDemo = useCallback(async () => {
    const payload = { user: DEMO_USER, company: DEMO_COMPANY, isDemo: true };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(payload));
    setState({ user: DEMO_USER, company: DEMO_COMPANY, isLoading: false, isDemo: true });
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setState({ user: null, company: null, isLoading: false, isDemo: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
