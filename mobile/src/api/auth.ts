import client from './client';
import { ApiResponse, User } from '../types';

interface LoginInput {
  email: string;
  password: string;
}

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
  phone?: string;
  storeId?: string;
}

interface CustomerProfile {
  id: string;
  phone: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
}

interface AuthResponse {
  user: User;
  token: string;
  customer?: CustomerProfile;
}

interface MeResponse {
  user: User;
  customer: CustomerProfile | null;
}

export const authApi = {
  login: async (data: LoginInput): Promise<ApiResponse<AuthResponse>> => {
    const response = await client.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterInput): Promise<ApiResponse<AuthResponse>> => {
    const response = await client.post('/auth/register', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<MeResponse>> => {
    const response = await client.get('/auth/me');
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }): Promise<ApiResponse<{ message: string }>> => {
    const response = await client.post('/auth/change-password', data);
    return response.data;
  },
};
