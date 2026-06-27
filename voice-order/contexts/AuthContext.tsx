import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import type { User } from '@/types/api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  hasOnboarded: boolean | null;
  login: (email: string, password: string) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_KEY = 'auth_user';
const ONBOARDED_KEY = 'has_onboarded';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    async function loadAuth() {
      try {
        const [userData, onboardedData] = await Promise.all([
          AsyncStorage.getItem(USER_KEY),
          AsyncStorage.getItem(ONBOARDED_KEY),
        ]);
        if (userData) setUser(JSON.parse(userData) as User);
        setHasOnboarded(onboardedData === 'true');
      } catch {
        setHasOnboarded(false);
      } finally {
        setIsLoading(false);
      }
    }
    loadAuth();
  }, []);

  const login = useCallback(async (email: string, _password: string) => {
    const mockUser: User = {
      id: 'user-' + Date.now(),
      email,
      firstName: email.split('@')[0] ?? 'Utilisateur',
      lastName: 'Dupont',
      role: 'customer',
      customer: {
        id: 'cust-' + Date.now(),
        phone: '+33 6 12 34 56 78',
        email,
        firstName: email.split('@')[0] ?? 'Utilisateur',
        lastName: 'Dupont',
      },
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
  }, []);

  const register = useCallback(async (firstName: string, lastName: string, email: string, _password: string) => {
    const mockUser: User = {
      id: 'user-' + Date.now(),
      email,
      firstName,
      lastName,
      role: 'customer',
      customer: {
        id: 'cust-' + Date.now(),
        phone: '',
        email,
        firstName,
        lastName,
      },
    };
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(mockUser));
    setUser(mockUser);
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
    setHasOnboarded(true);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, hasOnboarded, login, register, logout, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
