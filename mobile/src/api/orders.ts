import client from './client';
import { ApiResponse, Order } from '../types';

interface OrderFilters {
  page?: number;
  limit?: number;
  storeId?: string;
  customerId?: string;
  status?: string;
}

interface CreateOrderInput {
  storeId: string;
  customerId: string;
  cartId: string;
  deliveryFee?: number;
  notes?: string;
}

export const ordersApi = {
  getAll: async (filters: OrderFilters = {}): Promise<ApiResponse<Order[]>> => {
    const response = await client.get('/orders', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Order>> => {
    const response = await client.get(`/orders/${id}`);
    return response.data;
  },

  getByNumber: async (orderNumber: string): Promise<ApiResponse<Order>> => {
    const response = await client.get(`/orders/number/${orderNumber}`);
    return response.data;
  },

  create: async (data: CreateOrderInput): Promise<ApiResponse<Order>> => {
    const response = await client.post('/orders', data);
    return response.data;
  },

  updateStatus: async (id: string, status: string): Promise<ApiResponse<Order>> => {
    const response = await client.patch(`/orders/${id}/status`, { status });
    return response.data;
  },
};
