import { z } from "zod";

export const createOrderSchema = z.object({
  body: z.object({
    storeId: z.string().uuid(),
    customerId: z.string().uuid(),
    cartId: z.string().uuid(),
    deliveryFee: z.number().min(0).optional(),
    notes: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "DELIVERING", "DELIVERED", "CANCELLED"]),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const orderQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    storeId: z.string().uuid().optional(),
    customerId: z.string().uuid().optional(),
    status: z.string().optional(),
  }).optional(),
  params: z.object({}).optional(),
});

export const createPaymentSchema = z.object({
  body: z.object({
    provider: z.string().min(1),
    amount: z.number().positive(),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});
