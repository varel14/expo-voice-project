import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../api/products';

export const useProducts = (filters?: {
  storeId?: string;
  categoryId?: string;
  search?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery(
    ['products', filters],
    () => productsApi.getAll(filters || {}),
    {
      staleTime: 5 * 60 * 1000,
    }
  );
};

export const useProduct = (id: string) => {
  return useQuery(
    ['product', id],
    () => productsApi.getById(id),
    {
      enabled: !!id,
    }
  );
};

export const useCategories = (storeId: string) => {
  return useQuery(
    ['categories', storeId],
    () => productsApi.getCategories(storeId),
    {
      enabled: !!storeId,
      staleTime: 10 * 60 * 1000,
    }
  );
};
