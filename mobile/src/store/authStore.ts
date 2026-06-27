import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { authApi } from '../api/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; role?: string; phone?: string; storeId?: string }) => Promise<void>;
  logout: () => Promise<void>;
  initAuth: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login({ email, password });
          if (response.success && response.data) {
            const userWithProfile = {
              ...response.data.user,
              customer: response.data.customer || undefined,
            };
            set({
              user: userWithProfile,
              token: response.data.token,
              isAuthenticated: true,
            });
            await AsyncStorage.setItem('auth_token', response.data.token);
          }
        } finally {
          set({ isLoading: false });
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          const response = await authApi.register(data);
          if (response.success && response.data) {
            const userWithProfile = {
              ...response.data.user,
              customer: response.data.customer || undefined,
            };
            set({
              user: userWithProfile,
              token: response.data.token,
              isAuthenticated: true,
            });
            await AsyncStorage.setItem('auth_token', response.data.token);
          }
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('auth_user');
        set({ user: null, token: null, isAuthenticated: false });
      },

      initAuth: async () => {
        const token = await AsyncStorage.getItem('auth_token');
        if (token) {
          try {
            const response = await authApi.getMe();
            if (response.success && response.data) {
              const userWithProfile = {
                ...response.data.user,
                customer: response.data.customer || undefined,
              };
              set({ user: userWithProfile, token, isAuthenticated: true });
            }
          } catch {
            await AsyncStorage.removeItem('auth_token');
          }
        }
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
