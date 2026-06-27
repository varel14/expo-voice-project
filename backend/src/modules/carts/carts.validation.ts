import { z } from "zod";

export const createCartSchema = z.object({
  body: z.object({
    customerId: z.string().uuid().optional(),
    voiceSessionId: z.string().uuid().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

export const addItemSchema = z.object({
  body: z.object({
    productId: z.string().uuid(),
    variantId: z.string().uuid().optional(),
    quantity: z.number().int().min(1),
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(0),
  }),
  query: z.object({}).optional(),
  params: z.object({
    itemId: z.string().uuid(),
  }),
});

export const cartParamsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid(),
  }),
});
