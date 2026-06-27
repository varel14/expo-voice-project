import client from './client';
import { ApiResponse, Customer, CustomerAddress } from '../types';

interface CustomerFilters {
  page?: number;
  limit?: number;
  storeId?: string;
  search?: string;
}

export const customersApi = {
  getAll: async (filters: CustomerFilters = {}): Promise<ApiResponse<Customer[]>> => {
    const response = await client.get('/customers', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Customer>> => {
    const response = await client.get(`/customers/${id}`);
    return response.data;
  },

  getByPhone: async (storeId: string, phone: string): Promise<ApiResponse<Customer>> => {
    const response = await client.get('/customers/by-phone', { params: { storeId, phone } });
    return response.data;
  },

  create: async (data: Partial<Customer>): Promise<ApiResponse<Customer>> => {
    const response = await client.post('/customers', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Customer>): Promise<ApiResponse<Customer>> => {
    const response = await client.patch(`/customers/${id}`, data);
    return response.data;
  },

  addAddress: async (customerId: string, data: Partial<CustomerAddress>): Promise<ApiResponse<CustomerAddress>> => {
    const response = await client.post(`/customers/${customerId}/addresses`, data);
    return response.data;
  },
};
