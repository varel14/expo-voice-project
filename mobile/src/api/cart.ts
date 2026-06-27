import client from './client';
import { ApiResponse, Cart, CartItem } from '../types';

interface AddItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export const cartApi = {
  create: async (customerId?: string, voiceSessionId?: string): Promise<ApiResponse<Cart>> => {
    const response = await client.post('/carts', { customerId, voiceSessionId });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Cart>> => {
    const response = await client.get(`/carts/${id}`);
    return response.data;
  },

  addItem: async (cartId: string, data: AddItemInput): Promise<ApiResponse<CartItem>> => {
    const response = await client.post(`/carts/${cartId}/items`, data);
    return response.data;
  },

  updateItem: async (itemId: string, quantity: number): Promise<ApiResponse<CartItem>> => {
    const response = await client.patch(`/carts/items/${itemId}`, { quantity });
    return response.data;
  },

  removeItem: async (itemId: string): Promise<ApiResponse<void>> => {
    const response = await client.delete(`/carts/items/${itemId}`);
    return response.data;
  },
};
