import client from './client';
import { ApiResponse, Product, ProductWithDetails, Category } from '../types';

interface ProductFilters {
  page?: number;
  limit?: number;
  storeId?: string;
  categoryId?: string;
  search?: string;
  isAvailable?: boolean;
}

export const productsApi = {
  getAll: async (filters: ProductFilters = {}): Promise<ApiResponse<Product[]>> => {
    const response = await client.get('/products', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<ProductWithDetails>> => {
    const response = await client.get(`/products/${id}`);
    return response.data;
  },

  getCategories: async (storeId: string): Promise<ApiResponse<Category[]>> => {
    const response = await client.get(`/products/categories/${storeId}`);
    return response.data;
  },
};
