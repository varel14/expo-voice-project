import { z } from "zod";

export const updateStockSchema = z.object({
  body: z.object({
    quantityAvailable: z.number().int().min(0),
    minimumStock: z.number().int().min(0).optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({ productId: z.string().uuid() }),
});

export const adjustStockSchema = z.object({
  body: z.object({
    quantity: z.number().int(),
    reason: z.string().min(1),
  }),
  query: z.object({}).optional(),
  params: z.object({ productId: z.string().uuid() }),
});

export const lowStockQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    storeId: z.string().uuid().optional(),
  }).optional(),
  params: z.object({}).optional(),
});
