import { useQuery, useMutation } from '@tanstack/react-query';
import { ordersApi } from '../api/orders';

export const useOrders = (filters?: {
  storeId?: string;
  customerId?: string;
  status?: string;
  page?: number;
  limit?: number;
}) => {
  return useQuery(
    ['orders'],
    () => ordersApi.getAll(filters),
    {
      staleTime: 2 * 60 * 1000,
    }
  );
};

export const useOrder = (id: string) => {
  return useQuery(
    ['order', id],
    () => ordersApi.getById(id),
    {
      enabled: !!id,
    }
  );
};

export const useCreateOrder = () => {
  return useMutation(
    (data: {
      storeId: string;
      customerId: string;
      cartId: string;
      deliveryFee?: number;
      notes?: string;
    }) => ordersApi.create(data)
  );
};
