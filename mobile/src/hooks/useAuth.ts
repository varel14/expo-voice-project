import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, login, register, logout } = useAuthStore();

  const loginMutation = useMutation(
    ({ email, password }: { email: string; password: string }) => login(email, password),
    {
      onError: (error: any) => {
        console.error('Login failed:', error);
      },
    }
  );

  const registerMutation = useMutation(
    (data: { email: string; password: string; firstName: string; lastName: string }) => register(data),
    {
      onError: (error: any) => {
        console.error('Registration failed:', error);
      },
    }
  );

  return {
    user,
    isAuthenticated,
    loginMutation,
    registerMutation,
    logout,
  };
};

export const useMe = () => {
  return useQuery('me', () => authApi.getMe(), {
    enabled: false,
    retry: false,
  });
};
