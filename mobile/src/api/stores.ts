import client from './client';
import { ApiResponse, Store } from '../types';

interface StoreFilters {
  page?: number;
  limit?: number;
  status?: string;
}

export const storesApi = {
  getAll: async (filters: StoreFilters = {}): Promise<ApiResponse<Store[]>> => {
    const response = await client.get('/stores', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Store>> => {
    const response = await client.get(`/stores/${id}`);
    return response.data;
  },

  create: async (data: Partial<Store>): Promise<ApiResponse<Store>> => {
    const response = await client.post('/stores', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Store>): Promise<ApiResponse<Store>> => {
    const response = await client.patch(`/stores/${id}`, data);
    return response.data;
  },
};
